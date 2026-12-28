import type { Prisma, StockReason } from "@generated/prisma/client.js";

type StockChange = {
  variantId: number;
  /** Số có dấu: âm = xuất kho, dương = nhập kho */
  change: number;
  reason: StockReason;
  storeId?: number;
  orderId?: number;
  /** Người thao tác */
  userId?: number;
  note?: string | null;
};

/**
 * Ghi 1 dòng lịch sử kho. Gọi ngay sau lệnh đổi stock, trong cùng transaction:
 * đọc lại stock lúc này (dòng đang bị khóa) nên stockAfter luôn đúng.
 */
export async function recordStock(
  tx: Prisma.TransactionClient,
  { variantId, change, reason, storeId, orderId, userId, note }: StockChange,
) {
  if (change === 0) return;
  const { stock } = await tx.productVariant.findUniqueOrThrow({ where: { id: variantId }, select: { stock: true } });
  await tx.stockMovement.create({
    data: { variantId, storeId, change, stockAfter: stock, reason, orderId, userId, note: note || null },
  });
}
