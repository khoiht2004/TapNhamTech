import { z } from "zod";

export const PRODUCT_SORTS = ["newest", "price_asc", "price_desc", "discount"] as const;

/** Query của GET /products (mọi giá trị trên URL đều là string → dùng coerce) */
export const listProductsQuerySchema = z.object({
  category: z.string().trim().min(1).optional(),
  onSale: z
    .enum(["true", "false"], { error: "onSale chỉ nhận true hoặc false" })
    .transform((v) => v === "true")
    .optional(),
  sort: z.enum(PRODUCT_SORTS, { error: "Kiểu sắp xếp không hợp lệ" }).default("newest"),
  page: z.coerce.number({ error: "page phải là số" }).int().min(1, "page tối thiểu là 1").default(1),
  limit: z.coerce
    .number({ error: "limit phải là số" })
    .int()
    .min(1, "limit tối thiểu là 1")
    .max(60, "limit tối đa là 60")
    .default(20),
});
