import type { Prisma, RefundStatus } from "@generated/prisma/client.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { audit } from "@src/modules/audit/audit.js";
import { toPagination } from "@src/modules/admin/admin.schema.js";
import { notificationService } from "@src/modules/notification/notification.service.js";

type Db = Prisma.TransactionClient;

export type NewRefund = {
  amount: number;
  reason: string;
  orderId?: number;
  paymentId?: number;
  bankTransactionId?: number;
};

export type ListRefundsQuery = { status: RefundStatus | "all"; search?: string | undefined; page: number; limit: number };

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;

export const refundService = {
  /** Tạo yêu cầu hoàn tiền + báo ADMIN. Gọi trong transaction của thao tác gây ra (hủy đơn, gán dư tiền...) */
  async request(tx: Db, refund: NewRefund) {
    if (refund.amount <= 0) return null;
    const created = await tx.refundRequest.create({
      data: { ...refund, reason: refund.reason.slice(0, 255) },
      select: { publicId: true },
    });
    await notificationService.refundRequested(tx, { publicId: created.publicId, amount: refund.amount, reason: refund.reason });
    return created;
  },

  async list({ status, search, page, limit }: ListRefundsQuery) {
    const where: Prisma.RefundRequestWhereInput = {
      ...(status !== "all" && { status }),
      ...(search && {
        OR: [
          { order: { code: { contains: search.replace(/^#/, "") } } },
          { bankTransaction: { content: { contains: search } } },
          { reason: { contains: search } },
        ],
      }),
    };
    const [rows, total, pending] = await Promise.all([
      prisma.refundRequest.findMany({
        where,
        orderBy: [{ status: "asc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          publicId: true,
          amount: true,
          reason: true,
          status: true,
          note: true,
          createdAt: true,
          processedAt: true,
          order: { select: { publicId: true, code: true, recipientName: true, phone: true } },
          bankTransaction: { select: { content: true, referenceCode: true, gateway: true, transactionDate: true } },
          processedBy: { select: { email: true, profile: { select: { fullName: true } } } },
        },
      }),
      prisma.refundRequest.count({ where }),
      prisma.refundRequest.count({ where: { status: "PENDING" } }),
    ]);
    return {
      items: rows.map(({ publicId, amount, order, processedBy, ...r }) => ({
        id: publicId,
        ...r,
        amount: Number(amount),
        order: order && { id: order.publicId, code: order.code, recipientName: order.recipientName, phone: order.phone },
        processedBy: processedBy && (processedBy.profile?.fullName ?? processedBy.email),
      })),
      pagination: toPagination(page, limit, total),
      pendingCount: pending,
    };
  },

  /** Admin đã chuyển trả xong. Payment gắn kèm chuyển REFUNDED khi không còn yêu cầu nào của nó đang chờ */
  async complete(adminId: number, publicId: string, note: string) {
    await prisma.$transaction(async (tx) => {
      const refund = await tx.refundRequest.findUnique({
        where: { publicId },
        select: { id: true, amount: true, paymentId: true, order: { select: { publicId: true, code: true } } },
      });
      if (!refund) throw AppError.notFound("Không tìm thấy yêu cầu hoàn tiền");
      const { count } = await tx.refundRequest.updateMany({
        where: { id: refund.id, status: "PENDING" },
        data: { status: "DONE", note, processedAt: new Date(), processedById: adminId },
      });
      if (count === 0) throw AppError.conflict("Yêu cầu này đã được hoàn tất");

      if (refund.paymentId !== null) {
        const stillPending = await tx.refundRequest.count({ where: { paymentId: refund.paymentId, status: "PENDING" } });
        if (stillPending === 0) {
          await tx.payment.updateMany({ where: { id: refund.paymentId, status: "PAID" }, data: { status: "REFUNDED" } });
        }
      }
      const amount = vnd(Number(refund.amount));
      await audit(tx, {
        actorId: adminId,
        action: "payment.refunded",
        entityType: refund.order ? "order" : "refund",
        entityId: refund.order?.publicId ?? publicId,
        summary: refund.order ? `Đã hoàn ${amount} cho đơn #${refund.order.code}: ${note}` : `Đã hoàn ${amount}: ${note}`,
      });
    });
  },
};
