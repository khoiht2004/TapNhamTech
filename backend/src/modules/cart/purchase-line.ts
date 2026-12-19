import type { Prisma } from "@generated/prisma/client.js";
import { MAX_QUANTITY_PER_LINE } from "@src/constants/index.js";

/** Field của variant cần để hiển thị + tính tiền 1 dòng hàng (giỏ hàng và đặt hàng dùng chung) */
export const lineVariantSelect = {
  id: true,
  publicId: true,
  sku: true,
  name: true,
  price: true,
  salePrice: true,
  stock: true,
  isActive: true,
  product: { select: { publicId: true, name: true, slug: true, thumbnailUrl: true, status: true } },
} satisfies Prisma.ProductVariantSelect;

export type LineVariant = Prisma.ProductVariantGetPayload<{ select: typeof lineVariantSelect }>;

export const isSellable = (v: LineVariant) => v.isActive && v.product.status === "ACTIVE";

export const maxQuantityOf = (v: LineVariant) => (isSellable(v) ? Math.min(v.stock, MAX_QUANTITY_PER_LINE) : 0);

export function toLine(variant: LineVariant, quantity: number) {
  const price = Number(variant.price);
  return {
    variantId: variant.publicId,
    productId: variant.product.publicId,
    name: variant.product.name,
    slug: variant.product.slug,
    variantName: variant.name,
    thumbnailUrl: variant.product.thumbnailUrl,
    price,
    unitPrice: variant.salePrice === null ? price : Number(variant.salePrice),
    quantity,
    /** 0 = ngừng bán hoặc hết hàng; nhỏ hơn quantity = kho không còn đủ */
    maxQuantity: maxQuantityOf(variant),
  };
}
