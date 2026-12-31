import type { Prisma } from "@generated/prisma/client.js";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { audit } from "@src/modules/audit/audit.js";
import { notificationService } from "@src/modules/notification/notification.service.js";
import { releaseOrder } from "@src/modules/order/release-order.js";
import { orderLines, shipFromStore } from "@src/modules/order/store-reservation.js";
import { refundService } from "@src/modules/refund/refund.service.js";
import { bankAccountService } from "./bank-account.service.js";
import type { SepayWebhookDto } from "./payment.schema.js";

type Db = Prisma.TransactionClient;

/** Mã đơn 12 số đứng riêng trong nội dung CK (ngân hàng hay chèn thêm chữ trước/sau) */
const ORDER_CODE_IN_CONTENT = /(?<!\d)(\d{12})(?!\d)/g;

const EXPIRED_NOTE = "Hết hạn thanh toán chuyển khoản";

/** "2024-07-02 11:08:33" giờ VN → Date; sai định dạng thì null */
function parseSepayDate(value?: string | null) {
  if (!value) return null;
  const date = new Date(`${value.replace(" ", "T")}+07:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Đánh dấu 1 payment chuyển khoản đã nhận tiền + thông báo + audit. Gọi trong transaction */
async function markPaid(
  tx: Db,
  payment: { id: number; order: { publicId: string; code: string } },
  bankTx: {
    id: number;
    referenceCode: string | null;
    amount: number;
    raw: unknown;
  },
  actorId: number | null,
  summary: string,
) {
  // Điều kiện PENDING trong UPDATE: webhook và admin gán tay cùng lúc chỉ 1 bên thắng
  const { count } = await tx.payment.updateMany({
    where: { id: payment.id, status: "PENDING" },
    data: {
      status: "PAID",
      paidAt: new Date(),
      transactionId: bankTx.referenceCode ?? `SEPAY-${bankTx.id}`,
      rawResponse: bankTx.raw as Prisma.InputJsonValue,
    },
  });
  if (count === 0) return false;

  await tx.bankTransaction.update({
    where: { id: bankTx.id },
    data: { status: "MATCHED", paymentId: payment.id },
  });
  await notificationService.paymentReceived(tx, {
    ...payment.order,
    amount: bankTx.amount,
  });
  await audit(tx, {
    actorId,
    action: "payment.received",
    entityType: "order",
    entityId: payment.order.publicId,
    summary,
  });
  return true;
}

/**
 * Đã nhận đủ tiền: tự xác nhận đơn, xuất kho tại chi nhánh đang giữ hàng (hàng đã giữ sẵn nên không thể thiếu).
 * Đơn cũ chưa giữ hàng theo chi nhánh thì để nhân viên xác nhận tay như trước
 */
async function autoConfirm(tx: Db, orderPublicId: string) {
  const order = await tx.order.findUnique({
    where: { publicId: orderPublicId },
    select: {
      id: true,
      status: true,
      reservedStore: { select: { id: true, name: true } },
      items: { select: { variantId: true, quantity: true, productName: true, variantName: true } },
    },
  });
  if (!order || order.status !== "PENDING" || !order.reservedStore) return;
  const store = order.reservedStore;
  const { count } = await tx.order.updateMany({
    where: { id: order.id, status: "PENDING" },
    data: { status: "CONFIRMED", fulfilledStoreId: store.id, reservedStoreId: null },
  });
  if (count === 0) return;
  await shipFromStore(tx, { orderId: order.id, reservedStoreId: store.id, store, lines: orderLines(order.items), userId: null });
  await tx.orderStatusHistory.create({
    data: {
      orderId: order.id,
      fromStatus: "PENDING",
      toStatus: "CONFIRMED",
      note: `Tự động xác nhận sau khi nhận chuyển khoản (xuất từ ${store.name})`,
    },
  });
}

/** Đơn của chính chủ + lần thanh toán chuyển khoản mới nhất; không phải chuyển khoản thì báo lỗi */
export async function findOwnTransfer(userId: number, orderPublicId: string) {
  const order = await prisma.order.findFirst({
    where: { publicId: orderPublicId, userId },
    select: {
      code: true,
      status: true,
      payments: {
        orderBy: { id: "desc" },
        take: 1,
        select: {
          id: true,
          method: true,
          status: true,
          amount: true,
          paymentCode: true,
          expiresAt: true,
        },
      },
    },
  });
  if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
  const payment = order.payments[0];
  if (!payment || payment.method !== "BANK_TRANSFER" || !payment.paymentCode) {
    throw AppError.badRequest(Messages.PAYMENT_NOT_BANK_TRANSFER);
  }
  return { order, payment: { ...payment, paymentCode: payment.paymentCode } };
}

class PaymentService {
  /** Thông tin chuyển khoản của 1 đơn cho chính chủ đơn (trang quét QR) */
  async transferInfo(userId: number, orderPublicId: string) {
    const { order, payment } = await findOwnTransfer(userId, orderPublicId);

    const amount = Number(payment.amount);
    const account = await bankAccountService.getActive();
    return {
      orderCode: order.code,
      orderStatus: order.status,
      status: payment.status,
      amount,
      content: payment.paymentCode,
      expiresAt: payment.expiresAt,
      bank: account && {
        bankName: account.bankName,
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        branch: account.branch,
      },
      // Ảnh QR đi qua API của mình (xem qrImage): trình duyệt không phải gọi tên miền ngoài
      qrPath: account ? `/orders/${orderPublicId}/payment/qr` : null,
    };
  }

  /**
   * Ảnh QR của đơn đang chờ chuyển khoản, backend tải từ dịch vụ QR rồi trả lại.
   * Lý do: extension chặn quảng cáo / mạng công ty hay chặn ảnh từ tên miền lạ → khách thấy khung trắng.
   * Công khai vì thẻ <img> không gửi được token; publicId 12 ký tự ngẫu nhiên, chỉ trả cho đơn còn chờ trả tiền
   */
  async qrImage(orderPublicId: string) {
    const order = await prisma.order.findFirst({
      where: { publicId: orderPublicId, status: "PENDING" },
      select: {
        payments: {
          orderBy: { id: "desc" },
          take: 1,
          select: { method: true, status: true, amount: true, paymentCode: true },
        },
      },
    });
    const payment = order?.payments[0];
    if (!payment || payment.method !== "BANK_TRANSFER" || payment.status !== "PENDING" || !payment.paymentCode) {
      throw AppError.notFound(Messages.ORDER_NOT_FOUND);
    }
    const account = await bankAccountService.getActive();
    if (!account) throw AppError.notFound("Cửa hàng chưa cấu hình tài khoản nhận tiền");

    const url = bankAccountService.qrUrl(account, Number(payment.amount), payment.paymentCode);
    let res: Response;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    } catch {
      throw new AppError(HttpStatus.BAD_GATEWAY, "Không tạo được mã QR, vui lòng thử lại");
    }
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/")) {
      throw new AppError(HttpStatus.BAD_GATEWAY, "Không tạo được mã QR, vui lòng thử lại");
    }
    return { body: Buffer.from(await res.arrayBuffer()), contentType: type };
  }

  /**
   * Webhook SePay. Luôn lưu giao dịch; trùng sepayId thì bỏ qua (SePay có thể gửi lại).
   * Chỉ tự xác nhận khi: tìm được mã đơn trong nội dung, đúng số tiền, payment còn PENDING và chưa hết hạn.
   */
  async handleSepayWebhook(body: SepayWebhookDto, raw: unknown) {
    if (body.transferType !== "in") return { result: "ignored" as const };

    return prisma.$transaction(async (tx) => {
      const exists = await tx.bankTransaction.findUnique({
        where: { sepayId: BigInt(body.id) },
        select: { id: true },
      });
      if (exists) return { result: "duplicate" as const };

      const amount = Math.round(body.transferAmount);
      const content = `${body.content ?? ""} ${body.code ?? ""}`.trim();
      const bankTx = await tx.bankTransaction.create({
        data: {
          sepayId: BigInt(body.id),
          gateway: body.gateway?.slice(0, 50) ?? null,
          accountNumber: body.accountNumber?.slice(0, 30) ?? null,
          amount,
          content: (body.content ?? "").slice(0, 500),
          referenceCode: body.referenceCode?.slice(0, 100) || null,
          transactionDate: parseSepayDate(body.transactionDate),
          raw: raw as Prisma.InputJsonValue,
          status: "UNMATCHED",
        },
        select: { id: true, referenceCode: true },
      });

      const unmatched = async (note: string) => {
        await tx.bankTransaction.update({
          where: { id: bankTx.id },
          data: { note },
        });
        return { result: "unmatched" as const, note };
      };

      const codes = [
        ...new Set(
          [...content.matchAll(ORDER_CODE_IN_CONTENT)].map((m) => m[1]!),
        ),
      ];
      if (codes.length === 0)
        return unmatched("Không tìm thấy mã đơn trong nội dung");

      const payment = await tx.payment.findFirst({
        where: { method: "BANK_TRANSFER", order: { code: { in: codes } } },
        orderBy: { id: "desc" },
        select: {
          id: true,
          status: true,
          amount: true,
          expiresAt: true,
          order: { select: { publicId: true, code: true, status: true } },
        },
      });
      if (!payment) return unmatched("Mã đơn không khớp đơn chuyển khoản nào");
      if (payment.status !== "PENDING" || payment.order.status !== "PENDING") {
        return unmatched(`Đơn #${payment.order.code} không còn chờ thanh toán`);
      }
      if (payment.expiresAt && payment.expiresAt < new Date()) {
        return unmatched(`Đơn #${payment.order.code} đã hết hạn thanh toán`);
      }
      if (amount !== Number(payment.amount)) {
        return unmatched(
          `Số tiền ${amount.toLocaleString("vi-VN")}đ không khớp đơn #${payment.order.code} (${Number(payment.amount).toLocaleString("vi-VN")}đ)`,
        );
      }

      const paid = await markPaid(
        tx,
        payment,
        { ...bankTx, amount, raw },
        null,
        `Nhận chuyển khoản ${amount.toLocaleString("vi-VN")}đ cho đơn #${payment.order.code} (tự động)`,
      );
      if (!paid)
        return unmatched(`Đơn #${payment.order.code} không còn chờ thanh toán`);
      await autoConfirm(tx, payment.order.publicId);
      return { result: "matched" as const, orderCode: payment.order.code };
    });
  }

  /** Cron: đơn chuyển khoản quá hạn mà chưa trả tiền → hủy, trả kho. Đơn đã xác nhận thì không đụng */
  async expireOverdue(now = new Date()) {
    const overdue = await prisma.payment.findMany({
      where: {
        method: "BANK_TRANSFER",
        status: "PENDING",
        expiresAt: { lt: now },
        order: { status: "PENDING" },
      },
      select: { orderId: true, order: { select: { userId: true } } },
      take: 100,
    });

    let cancelled = 0;
    for (const { orderId, order } of overdue) {
      await prisma.$transaction(async (tx) => {
        // Điều kiện PENDING trong UPDATE: khách vừa trả tiền / admin vừa xử lý thì bỏ qua
        const paidNow = await tx.payment.count({
          where: { orderId, status: "PAID" },
        });
        if (paidNow > 0) return;
        const { count } = await tx.order.updateMany({
          where: { id: orderId, status: "PENDING" },
          data: { status: "CANCELLED", cancelReason: EXPIRED_NOTE },
        });
        if (count === 0) return;
        await releaseOrder(tx, orderId, order.userId);
        await tx.orderStatusHistory.create({
          data: {
            orderId,
            fromStatus: "PENDING",
            toStatus: "CANCELLED",
            note: `Đơn hàng đã bị hủy: ${EXPIRED_NOTE}`,
          },
        });
        cancelled++;
      });
    }
    return cancelled;
  }

  /** Admin gán giao dịch chưa khớp vào 1 đơn. Tiền phải đủ (thừa thì admin tự hoàn phần dư) */
  async matchTransaction(
    adminId: number,
    txPublicId: string,
    orderCode: string,
  ) {
    return prisma.$transaction(async (tx) => {
      const bankTx = await tx.bankTransaction.findUnique({
        where: { publicId: txPublicId },
        select: {
          id: true,
          status: true,
          amount: true,
          referenceCode: true,
          raw: true,
        },
      });
      if (!bankTx) throw AppError.notFound("Không tìm thấy giao dịch");
      if (bankTx.status === "MATCHED")
        throw AppError.conflict("Giao dịch đã được gán cho đơn khác");
      if (bankTx.status === "REFUND")
        throw AppError.conflict("Giao dịch đã chuyển sang hoàn tiền");

      const payment = await tx.payment.findFirst({
        where: {
          method: "BANK_TRANSFER",
          order: { code: orderCode.replace(/^#/, "") },
        },
        orderBy: { id: "desc" },
        select: {
          id: true,
          status: true,
          amount: true,
          order: { select: { id: true, publicId: true, code: true, status: true } },
        },
      });
      if (!payment)
        throw AppError.notFound("Không tìm thấy đơn chuyển khoản với mã này");
      if (payment.status !== "PENDING")
        throw AppError.conflict(
          `Đơn #${payment.order.code} không còn chờ thanh toán`,
        );
      if (
        payment.order.status === "CANCELLED" ||
        payment.order.status === "RETURNED"
      ) {
        throw AppError.conflict(
          `Đơn #${payment.order.code} đã hủy, hãy hoàn tiền cho khách`,
        );
      }
      const amount = Number(bankTx.amount);
      if (amount < Number(payment.amount)) {
        throw AppError.conflict(
          `Giao dịch ${amount.toLocaleString("vi-VN")}đ chưa đủ tổng đơn ${Number(payment.amount).toLocaleString("vi-VN")}đ`,
        );
      }

      const paid = await markPaid(
        tx,
        payment,
        { ...bankTx, amount },
        adminId,
        `Gán giao dịch ${amount.toLocaleString("vi-VN")}đ cho đơn #${payment.order.code}`,
      );
      if (!paid)
        throw AppError.conflict(
          `Đơn #${payment.order.code} không còn chờ thanh toán`,
        );
      await autoConfirm(tx, payment.order.publicId);

      // Chuyển dư: phần dư vào danh sách hoàn tiền (không gắn payment: đơn vẫn PAID bình thường)
      const excess = amount - Number(payment.amount);
      if (excess > 0) {
        await refundService.request(tx, {
          orderId: payment.order.id,
          bankTransactionId: bankTx.id,
          amount: excess,
          reason: `Khách chuyển dư ${excess.toLocaleString("vi-VN")}đ cho đơn #${payment.order.code}`,
        });
      }
    });
  }

  /** Giao dịch chưa khớp cần trả lại khách (chuyển thiếu, chuyển trùng, tiền về sau khi đơn hết hạn...) */
  async refundTransaction(adminId: number, txPublicId: string, note: string) {
    await prisma.$transaction(async (tx) => {
      const bankTx = await tx.bankTransaction.findUnique({
        where: { publicId: txPublicId },
        select: { id: true, amount: true },
      });
      if (!bankTx) throw AppError.notFound("Không tìm thấy giao dịch");
      const { count } = await tx.bankTransaction.updateMany({
        where: { id: bankTx.id, status: "UNMATCHED" },
        data: { status: "REFUND", note },
      });
      if (count === 0)
        throw AppError.conflict("Chỉ hoàn tiền được giao dịch chưa khớp");
      await refundService.request(tx, {
        bankTransactionId: bankTx.id,
        amount: Number(bankTx.amount),
        reason: `Trả lại giao dịch chưa khớp: ${note}`,
      });
      await audit(tx, {
        actorId: adminId,
        action: "payment.transaction_refund",
        entityType: "bank_transaction",
        entityId: txPublicId,
        summary: `Chuyển giao dịch ${Number(bankTx.amount).toLocaleString("vi-VN")}đ sang hoàn tiền: ${note}`,
      });
    });
  }

  /** Admin bỏ qua giao dịch (tiền không phải của đơn hàng, đã xử lý ngoài hệ thống...) */
  async ignoreTransaction(adminId: number, txPublicId: string, note: string) {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.bankTransaction.updateMany({
        where: { publicId: txPublicId, status: "UNMATCHED" },
        data: { status: "IGNORED", note },
      });
      if (count === 0)
        throw AppError.conflict("Chỉ bỏ qua được giao dịch chưa khớp");
      await audit(tx, {
        actorId: adminId,
        action: "payment.transaction_ignored",
        entityType: "bank_transaction",
        entityId: txPublicId,
        summary: `Bỏ qua giao dịch: ${note}`,
      });
    });
  }
}

export const paymentService = new PaymentService();
