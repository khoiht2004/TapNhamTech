import type { Prisma } from "@generated/prisma/client.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";

type Db = Prisma.TransactionClient | typeof prisma;

/**
 * Giữ hàng theo chi nhánh.
 * store_inventories.stock = còn bán được, reserved = đang giữ cho đơn chờ xác nhận.
 * Đặt hàng: stock → reserved. Xác nhận: reserved giảm (hàng rời kho). Hủy trước xác nhận: reserved → stock.
 * Mọi lệnh đều có điều kiện trong UPDATE nên 2 đơn tranh món cuối thì chỉ 1 đơn được.
 */
export type StockLine = { variantId: number; quantity: number; label: string };

/** Sắp theo variantId: mọi transaction khóa dòng cùng thứ tự, tránh deadlock */
const sorted = (lines: StockLine[]) => [...lines].sort((a, b) => a.variantId - b.variantId);

export type StoreCandidate = { id: number; publicId: string; name: string; provinceCode: string | null; totalStock: number };

/** Các chi nhánh đang mở đủ hàng cho TRỌN đơn (không tách đơn qua nhiều chi nhánh) */
export async function findFulfillingStores(db: Db, lines: StockLine[]): Promise<StoreCandidate[]> {
  if (lines.length === 0) return [];
  const [stores, inventories] = await Promise.all([
    db.store.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
      select: { id: true, publicId: true, name: true, provinceCode: true },
    }),
    db.storeInventory.findMany({
      where: { variantId: { in: lines.map((l) => l.variantId) } },
      select: { storeId: true, variantId: true, stock: true },
    }),
  ]);
  return stores.flatMap((store) => {
    let totalStock = 0;
    for (const line of lines) {
      const stock = inventories.find((i) => i.storeId === store.id && i.variantId === line.variantId)?.stock ?? 0;
      if (stock < line.quantity) return [];
      totalStock += stock;
    }
    return [{ ...store, totalStock }];
  });
}

/** Giao tận nơi: ưu tiên chi nhánh cùng tỉnh với địa chỉ nhận, sau đó chi nhánh còn nhiều hàng nhất */
export function pickNearest(candidates: StoreCandidate[], provinceCode: string | null) {
  return [...candidates].sort((a, b) => {
    const near = Number(b.provinceCode === provinceCode && provinceCode !== null) - Number(a.provinceCode === provinceCode && provinceCode !== null);
    return near || b.totalStock - a.totalStock || a.id - b.id;
  })[0];
}

/** Đặt hàng: chuyển stock → reserved tại chi nhánh */
export async function reserveAtStore(tx: Prisma.TransactionClient, store: { id: number; name: string }, lines: StockLine[]) {
  for (const line of sorted(lines)) {
    const { count } = await tx.storeInventory.updateMany({
      where: { storeId: store.id, variantId: line.variantId, stock: { gte: line.quantity } },
      data: { stock: { decrement: line.quantity }, reserved: { increment: line.quantity } },
    });
    if (count === 0) throw AppError.conflict(`Chi nhánh "${store.name}" vừa hết "${line.label}", vui lòng thử lại`);
  }
}

/** Hủy đơn chưa xác nhận: trả reserved → stock */
export async function releaseReservation(tx: Prisma.TransactionClient, storeId: number, lines: StockLine[]) {
  for (const line of sorted(lines)) {
    await tx.storeInventory.updateMany({
      where: { storeId, variantId: line.variantId, reserved: { gte: line.quantity } },
      data: { stock: { increment: line.quantity }, reserved: { decrement: line.quantity } },
    });
  }
}

/**
 * Xác nhận đơn: xuất kho tại chi nhánh `store`.
 * - Đúng chi nhánh đang giữ: chỉ giảm reserved (hàng đã được giữ sẵn, không thể thiếu)
 * - Đổi chi nhánh: trả phần giữ ở chi nhánh cũ rồi trừ stock chi nhánh mới (có điều kiện)
 * - Đơn cũ chưa giữ theo chi nhánh (reservedStoreId = null): trừ stock chi nhánh như trước
 */
export async function shipFromStore(
  tx: Prisma.TransactionClient,
  args: { orderId: number; reservedStoreId: number | null; store: { id: number; name: string }; lines: StockLine[]; userId: number | null },
) {
  const { orderId, reservedStoreId, store, lines, userId } = args;
  if (reservedStoreId !== null && reservedStoreId !== store.id) {
    await releaseReservation(tx, reservedStoreId, lines);
  }
  for (const line of sorted(lines)) {
    const fromReserved = reservedStoreId === store.id;
    const { count } = await tx.storeInventory.updateMany({
      where: fromReserved
        ? { storeId: store.id, variantId: line.variantId, reserved: { gte: line.quantity } }
        : { storeId: store.id, variantId: line.variantId, stock: { gte: line.quantity } },
      data: fromReserved ? { reserved: { decrement: line.quantity } } : { stock: { decrement: line.quantity } },
    });
    if (count === 0) throw AppError.conflict(`Chi nhánh "${store.name}" không đủ tồn kho cho "${line.label}"`);
    await recordStock(tx, {
      variantId: line.variantId,
      storeId: store.id,
      change: -line.quantity,
      reason: "ORDER_CONFIRMED",
      orderId,
      ...(userId !== null && { userId }),
      note: `Xuất kho từ ${store.name}`,
    });
  }
}

/** Dòng hàng của đơn (bỏ các món đã bị xóa khỏi hệ thống) */
export const orderLines = (items: { variantId: number | null; quantity: number; productName: string; variantName: string }[]): StockLine[] =>
  items.flatMap((i) => (i.variantId === null ? [] : [{ variantId: i.variantId, quantity: i.quantity, label: `${i.productName} (${i.variantName})` }]));
