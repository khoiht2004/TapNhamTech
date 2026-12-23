import type { Prisma } from "@generated/prisma/client.js";
import { LOW_STOCK_THRESHOLD } from "@src/constants/index.js";

const hasStock = { some: { isActive: true, stock: { gt: 0 } } } satisfies Prisma.ProductVariantListRelationFilter;

/** 2 nhóm không trùng nhau, dùng chung cho danh sách sản phẩm và số trên trang Tổng quan */
export const stockFilter = {
  /** Không còn phiên bản đang bán nào có hàng */
  out: { variants: { none: hasStock.some } },
  /** Vẫn bán được nhưng có phiên bản đang bán còn ≤ ngưỡng (kể cả đã về 0) */
  low: {
    AND: [{ variants: hasStock }, { variants: { some: { isActive: true, stock: { lte: LOW_STOCK_THRESHOLD } } } }],
  },
} satisfies Record<string, Prisma.ProductWhereInput>;
