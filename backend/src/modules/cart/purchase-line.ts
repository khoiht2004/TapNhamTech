import type { Prisma } from "@generated/prisma/client.js";
import { MAX_QUANTITY_PER_LINE } from "@src/constants/index.js";
import { priceSelect, resolvePrice } from "@src/modules/pricing/variant-price.js";

/** Field của variant cần để hiển thị + tính tiền 1 dòng hàng (giỏ hàng và đặt hàng dùng chung) */
export const lineVariantSelect = () =>
  ({
    id: true,
    publicId: true,
    sku: true,
    name: true,
    ...priceSelect(),
    stock: true,
    isActive: true,
    product: { select: { publicId: true, name: true, slug: true, thumbnailUrl: true, status: true } },
  }) satisfies Prisma.ProductVariantSelect;

export type LineVariant = Prisma.ProductVariantGetPayload<{ select: ReturnType<typeof lineVariantSelect> }>;

export const isSellable = (v: LineVariant) => v.isActive && v.product.status === "ACTIVE";

/** Đang flash sale thì chỉ mua được tới số suất còn lại, để cả dòng hàng có chung 1 giá */
export const maxQuantityOf = (v: LineVariant) =>
  isSellable(v) ? Math.min(v.stock, MAX_QUANTITY_PER_LINE, resolvePrice(v).flash?.remaining ?? Infinity) : 0;

export function toLine(variant: LineVariant, quantity: number) {
  const { price, unitPrice, flash } = resolvePrice(variant);
  return {
    variantId: variant.publicId,
    productId: variant.product.publicId,
    name: variant.product.name,
    slug: variant.product.slug,
    variantName: variant.name,
    thumbnailUrl: variant.product.thumbnailUrl,
    price,
    unitPrice,
    isFlashSale: flash !== null,
    quantity,
    /** 0 = ngừng bán hoặc hết hàng; nhỏ hơn quantity = kho (hoặc suất flash sale) không còn đủ */
    maxQuantity: maxQuantityOf(variant),
  };
}
