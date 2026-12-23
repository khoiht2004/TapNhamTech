import { Prisma } from "@generated/prisma/client.js";

/**
 * Tính lại điểm đánh giá lưu sẵn (products.rating_avg, rating_count) từ review đang hiện.
 * Gọi trong cùng transaction ở mọi chỗ thêm, sửa, ẩn hoặc hiện review.
 */
export async function recalcProductRatings(db: Prisma.TransactionClient, productIds: number[]) {
  if (productIds.length === 0) return;
  await db.$executeRaw`
    UPDATE products p
    LEFT JOIN (
      SELECT product_id, ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS cnt
      FROM reviews
      WHERE is_hidden = 0 AND product_id IN (${Prisma.join(productIds)})
      GROUP BY product_id
    ) r ON r.product_id = p.id
    SET p.rating_avg = COALESCE(r.avg_rating, 0), p.rating_count = COALESCE(r.cnt, 0)
    WHERE p.id IN (${Prisma.join(productIds)})`;
}
