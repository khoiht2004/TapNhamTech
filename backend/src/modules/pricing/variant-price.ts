import { Prisma } from "@generated/prisma/client.js";

/**
 * NGUỒN DUY NHẤT quyết định giá bán của 1 phiên bản: giá flash sale (đang chạy, còn suất) nếu thấp hơn,
 * không thì giá khuyến mãi, cuối cùng là giá gốc. Có 2 dạng phải khớp nhau: Prisma select và SQL thô.
 */

/** Phần select thêm vào variant để tính được giá. Là hàm vì phụ thuộc thời điểm gọi */
export const priceSelect = () => {
  const now = new Date();
  return {
    price: true,
    salePrice: true,
    flashSaleItems: {
      where: { flashSale: { isActive: true, startsAt: { lte: now }, endsAt: { gt: now } } },
      select: { id: true, salePrice: true, quantity: true, soldCount: true },
    },
  } satisfies Prisma.ProductVariantSelect;
};

type PricedVariant = Prisma.ProductVariantGetPayload<{ select: ReturnType<typeof priceSelect> }>;

export type FlashDeal = { id: number; price: number; quantity: number; soldCount: number; remaining: number };

export type VariantPrice = {
  price: number;
  /** null = không giảm */
  salePrice: number | null;
  /** Giá khách phải trả */
  unitPrice: number;
  /** null = không bán theo giá flash sale */
  flash: FlashDeal | null;
};

export function resolvePrice(variant: PricedVariant): VariantPrice {
  const price = Number(variant.price);
  const normal = variant.salePrice === null ? price : Math.min(price, Number(variant.salePrice));

  // 1 phiên bản nằm trong nhiều đợt trùng giờ → lấy giá thấp nhất
  const flash = variant.flashSaleItems
    .map((f) => ({
      id: f.id,
      price: Number(f.salePrice),
      quantity: f.quantity,
      soldCount: f.soldCount,
      remaining: f.quantity - f.soldCount,
    }))
    .filter((f) => f.remaining > 0 && f.price < normal)
    .sort((a, b) => a.price - b.price)[0];

  const unitPrice = flash?.price ?? normal;
  return { price, salePrice: unitPrice < price ? unitPrice : null, unitPrice, flash: flash ?? null };
}

/** Thứ tự chọn phiên bản đại diện: còn hàng → flash sale → đang giảm giá → rẻ nhất */
export const compareDefaultVariant = (a: VariantPrice & { stock: number }, b: VariantPrice & { stock: number }) =>
  Number(b.stock > 0) - Number(a.stock > 0) ||
  Number(b.flash !== null) - Number(a.flash !== null) ||
  Number(b.salePrice !== null) - Number(a.salePrice !== null) ||
  a.unitPrice - b.unitPrice;

/** Thay cho bảng product_variants trong SQL thô: cột sale_price đã tính cả flash sale */
export const pricedVariantsSql = () => {
  const now = new Date();
  return Prisma.sql`(
    SELECT pv.id, pv.product_id, pv.price, pv.stock, pv.is_active,
           CASE WHEN fs.sale_price < COALESCE(pv.sale_price, pv.price) THEN fs.sale_price ELSE pv.sale_price END AS sale_price
    FROM product_variants pv
    LEFT JOIN (
      SELECT fi.variant_id, MIN(fi.sale_price) AS sale_price
      FROM flash_sale_items fi
      JOIN flash_sales f ON f.id = fi.flash_sale_id
      WHERE f.is_active = 1 AND f.starts_at <= ${now} AND f.ends_at > ${now} AND fi.sold_count < fi.quantity
      GROUP BY fi.variant_id
    ) fs ON fs.variant_id = pv.id
  )`;
};
