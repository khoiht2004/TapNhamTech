import type { Prisma } from "@generated/prisma/client.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";

/** Đơn bị hủy hoặc hoàn: trả lại kho, suất flash sale, lượt dùng mã và chốt lại thanh toán */
/** userId: người hủy (khách hoặc nhân viên), ghi vào lịch sử kho */
export async function releaseOrder(tx: Prisma.TransactionClient, orderId: number, userId: number) {
  const { couponId, fulfilledStoreId, items } = await tx.order.findUniqueOrThrow({
    where: { id: orderId },
    select: {
      couponId: true,
      fulfilledStoreId: true,
      items: { select: { variantId: true, flashSaleItemId: true, quantity: true } },
    },
  });

  // Sắp theo id: cùng thứ tự khóa dòng với lúc tạo đơn, tránh deadlock
  for (const { variantId, quantity } of [...items].sort((a, b) => (a.variantId ?? 0) - (b.variantId ?? 0))) {
    if (variantId === null) continue;
    await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: quantity } } });
    if (fulfilledStoreId !== null) {
      await tx.storeInventory.upsert({
        where: { storeId_variantId: { storeId: fulfilledStoreId, variantId } },
        create: { storeId: fulfilledStoreId, variantId, stock: quantity },
        update: { stock: { increment: quantity } },
      });
    }
    await recordStock(tx, {
      variantId,
      ...(fulfilledStoreId !== null && { storeId: fulfilledStoreId }),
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
  await tx.payment.updateMany({ where: { orderId, status: "PAID" }, data: { status: "REFUNDED" } });
}
