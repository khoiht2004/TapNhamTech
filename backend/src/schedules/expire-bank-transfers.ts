import { paymentService } from "@src/modules/payment/payment.service.js";

/** Đơn chuyển khoản quá BANK_TRANSFER_HOLD_MINUTES chưa trả tiền → hủy, trả kho */
export async function expireBankTransfers() {
  const cancelled = await paymentService.expireOverdue();
  if (cancelled > 0) console.log(`[cron] expireBankTransfers: đã hủy ${cancelled} đơn quá hạn`);
}
