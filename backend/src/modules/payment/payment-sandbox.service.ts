import { Messages } from "@src/constants/index.js";
import { env } from "@src/config/env.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { paymentService } from "./payment.service.js";
import type { SepayWebhookDto } from "./payment.schema.js";

/**
 * Sandbox chuyển khoản (chỉ bật khi PAYMENT_SANDBOX=true).
 * Không đi qua SePay: tự dựng payload đúng format webhook rồi gọi chính handler thật,
 * nên toàn bộ nghiệp vụ (khớp mã, so tiền, dedupe, thông báo, audit, hết hạn) giữ nguyên.
 */
export type SandboxTransferMode = "full" | "half";

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD HH:MM:SS" giờ VN, giống SePay gửi */
function sepayNow() {
  const d = new Date(Date.now() + 7 * 3600_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

async function pendingTransfer(userId: number, orderPublicId: string) {
  if (!env.PAYMENT_SANDBOX) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
  const order = await prisma.order.findFirst({
    where: { publicId: orderPublicId, userId },
    select: {
      status: true,
      payments: {
        orderBy: { id: "desc" },
        take: 1,
        select: { id: true, method: true, status: true, amount: true, paymentCode: true },
      },
    },
  });
  if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
  const payment = order.payments[0];
  if (!payment || payment.method !== "BANK_TRANSFER" || !payment.paymentCode) {
    throw AppError.badRequest("Đơn hàng này không thanh toán bằng chuyển khoản");
  }
  if (order.status !== "PENDING" || payment.status !== "PENDING") {
    throw AppError.conflict("Đơn không còn chờ thanh toán");
  }
  return { ...payment, paymentCode: payment.paymentCode };
}

export const paymentSandboxService = {
  async simulateTransfer(userId: number, orderPublicId: string, mode: SandboxTransferMode) {
    const payment = await pendingTransfer(userId, orderPublicId);
    const total = Number(payment.amount);
    const amount = mode === "full" ? total : Math.round(total / 2);
    // id lớn hơn hẳn id thật của SePay để không bao giờ trùng
    const id = Date.now() * 1000 + Math.floor(Math.random() * 1000);
    const body: SepayWebhookDto = {
      id,
      gateway: "SANDBOX",
      transactionDate: sepayNow(),
      accountNumber: "SANDBOX",
      code: null,
      content: `${payment.paymentCode} chuyen tien`,
      transferType: "in",
      transferAmount: amount,
      referenceCode: `SANDBOX${id}`,
    };
    return paymentService.handleSepayWebhook(body, body);
  },

  /** Cho đơn hết hạn ngay rồi chạy đúng job hủy của cron */
  async expireNow(userId: number, orderPublicId: string) {
    const payment = await pendingTransfer(userId, orderPublicId);
    await prisma.payment.updateMany({
      where: { id: payment.id, status: "PENDING" },
      data: { expiresAt: new Date(Date.now() - 1000) },
    });
    await paymentService.expireOverdue();
    return { expired: true };
  },
};
