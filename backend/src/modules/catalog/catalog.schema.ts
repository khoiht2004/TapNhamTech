import { z } from "zod";

/** relevance = theo độ khớp từ khóa, chỉ có tác dụng khi có q */
export const PRODUCT_SORTS = ["relevance", "newest", "popular", "price_asc", "price_desc", "discount"] as const;

/** "a,b,c" → ["a","b","c"] (bỏ phần tử rỗng, trùng) */
const csv = z
  .string()
  .trim()
  .transform((v) => [...new Set(v.split(",").map((s) => s.trim()).filter(Boolean))])
  .optional();

const booleanFlag = (field: string) =>
  z
    .enum(["true", "false"], { error: `${field} chỉ nhận true hoặc false` })
    .transform((v) => v === "true")
    .optional();

const price = (field: string) =>
  z.coerce.number({ error: `${field} phải là số` }).int().min(0, `${field} không được âm`).optional();

const pageSchema = z.coerce.number({ error: "page phải là số" }).int().min(1, "page tối thiểu là 1").default(1);

/** Query của GET /products (mọi giá trị trên URL đều là string → dùng coerce) */
export const listProductsQuerySchema = z
  .object({
    /** Từ khóa tìm theo tên (FULLTEXT) */
    q: z.string().trim().min(2, "Nhập ít nhất 2 ký tự").max(100, "Từ khóa tối đa 100 ký tự").optional(),
    category: z.string().trim().min(1).optional(),
    /** slug thương hiệu, cách nhau bởi dấu phẩy */
    brand: csv,
    /** slug dòng sản phẩm, cách nhau bởi dấu phẩy */
    series: csv,
    /**
     * Tiêu chí lọc dạng "code:slug" cách nhau bởi dấu phẩy, vd: tan_so_quet:120hz,chip_xu_ly:apple-a
     * Cùng tiêu chí → OR, khác tiêu chí → AND
     */
    attrs: csv.pipe(
      z
        .array(z.string().regex(/^[a-z0-9_]+:[a-z0-9-]+$/, "attrs phải có dạng code:slug"))
        .optional(),
    ),
    inStock: booleanFlag("inStock"),
    onSale: booleanFlag("onSale"),
    minPrice: price("minPrice"),
    maxPrice: price("maxPrice"),
    sort: z.enum(PRODUCT_SORTS, { error: "Kiểu sắp xếp không hợp lệ" }).optional(),
    page: pageSchema,
    limit: z.coerce
      .number({ error: "limit phải là số" })
      .int()
      .min(1, "limit tối thiểu là 1")
      .max(60, "limit tối đa là 60")
      .default(20),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: "minPrice phải nhỏ hơn hoặc bằng maxPrice",
  })
  // Có từ khóa thì mặc định xếp theo độ khớp; relevance mà không có từ khóa thì về mới nhất
  .transform(({ sort, ...q }) => ({ ...q, sort: sort && (sort !== "relevance" || q.q) ? sort : q.q ? ("relevance" as const) : ("newest" as const) }));

export const similarProductsQuerySchema = z.object({
  limit: z.coerce
    .number({ error: "limit phải là số" })
    .int()
    .min(1, "limit tối thiểu là 1")
    .max(20, "limit tối đa là 20")
    .default(10),
});

export const listReviewsQuerySchema = z.object({
  page: pageSchema,
  limit: z.coerce
    .number({ error: "limit phải là số" })
    .int()
    .min(1, "limit tối thiểu là 1")
    .max(20, "limit tối đa là 20")
    .default(5),
});
