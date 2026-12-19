import type { CartItem, ProductDetail, ProductVariant } from "@/types";

/** Dòng hàng cho đúng phiên bản đã chọn, dùng chung cho giỏ hàng và "Mua ngay" */
export function toCartItem(product: ProductDetail, variant: ProductVariant, quantity: number): CartItem {
  return {
    lineId: variant.id,
    productId: product.id,
    variantId: variant.id,
    variantName: variant.name,
    name: product.name,
    slug: product.slug,
    thumbnailUrl: product.images[0]?.url ?? null,
    unitPrice: variant.salePrice ?? variant.price,
    quantity,
  };
}
