import type { Prisma } from "@generated/prisma/client.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";
import { refundService } from "@src/modules/refund/refund.service.js";
import { orderLines, releaseReservation } from "./store-reservation.js";

/**
 * Đơn bị hủy hoặc hoàn: trả lại kho, suất flash sale, lượt dùng mã và chốt lại thanh toán.
 * userId: người hủy (khách hoặc nhân viên), ghi vào lịch sử kho
 */
export async function releaseOrder(tx: Prisma.TransactionClient, orderId: number, userId: number) {
  const { code, couponId, reservedStoreId, fulfilledStoreId, items, payments } = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    select: {
      code: true,
      couponId: true,
      reservedStoreId: true,
      fulfilledStoreId: true,
      items: { select: { variantId: true, flashSaleItemId: true, quantity: true, productName: true, variantName: true } },
      payments: { where: { status: "PAID", method: "BANK_TRANSFER" }, select: { id: true, amount: true } },
    },
  });

  const lines = orderLines(items);
  // Chưa xác nhận: hàng đang giữ ở chi nhánh → trả về số bán được. Đã xuất kho: nhập lại chi nhánh đã xuất
  if (reservedStoreId !== null) {
    await releaseReservation(tx, reservedStoreId, lines);
    await tx.order.update({ where: { id: orderId }, data: { reservedStoreId: null } });
  }
  const storeId = reservedStoreId ?? fulfilledStoreId;

  // Sắp theo id: cùng thứ tự khóa dòng với lúc tạo đơn, tránh deadlock
  for (const { variantId, quantity } of [...lines].sort((a, b) => a.variantId - b.variantId)) {
    await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: quantity } } });
    if (reservedStoreId === null && fulfilledStoreId !== null) {
      await tx.storeInventory.upsert({
        where: { storeId_variantId: { storeId: fulfilledStoreId, variantId } },
        create: { storeId: fulfilledStoreId, variantId, stock: quantity },
        update: { stock: { increment: quantity } },
      });
    }
    await recordStock(tx, {
      variantId,
      ...(storeId !== null && { storeId }),
      change: quantity,
      reason: "ORDER_RELEASE",
      orderId,
      userId,
    });
  }
  for (const { flashSaleItemId, quantity } of [...items].sort((a, b) => (a.flashSaleItemId ?? 0) - (b.flashSaleItemId ?? 0))) {
    if (flashSaleItemId === null) continue;
    await tx.flashSaleItem.update({ where: { id: flashSaleItemId }, data: { soldCount: { decrement: quantity } } });
  }

  const { count: usages } = await tx.couponUsage.deleteMany({ where: { orderId } });
  if (usages && couponId) {
    await tx.coupon.updateMany({ where: { id: couponId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
  }

  await tx.payment.updateMany({ where: { orderId, status: "PENDING" }, data: { status: "FAILED" } });
  // COD đã "thu" (thực ra chưa thu đồng nào) → REFUNDED luôn
  await tx.payment.updateMany({
    where: { orderId, status: "PAID", method: { not: "BANK_TRANSFER" } },
    data: { status: "REFUNDED" },
  });
  // Chuyển khoản đã nhận tiền: giữ PAID, sinh yêu cầu hoàn tiền. Admin chuyển trả xong mới thành REFUNDED
  for (const payment of payments) {
    await refundService.request(tx, {
      orderId,
      paymentId: payment.id,
      amount: Number(payment.amount),
      reason: `Đơn #${code} bị hủy sau khi khách đã chuyển khoản`,
    });
  }
}
