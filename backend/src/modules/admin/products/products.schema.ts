import { z } from "zod";
import { adminListBase, money, imageUrlSchema } from "../admin.schema.js";

const PRODUCT_STATUSES = ["ACTIVE", "DRAFT", "HIDDEN"] as const;
/** Khớp images.remotePatterns của frontend: domain khác sẽ không hiện được ảnh */
export const listAdminProductsQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", ...PRODUCT_STATUSES]).default("all"),
  /** publicId danh mục (cha thì gồm cả danh mục con) */
  category: z.string().min(1).optional(),
  /** publicId thương hiệu */
  brand: z.string().min(1).optional(),
  /** publicId chi nhánh để lọc tồn kho theo chi nhánh */
  store: z.string().min(1).optional(),
  /** low = sắp hết, out = hết hàng */
  stock: z.enum(["low", "out"], { error: "Bộ lọc tồn kho không hợp lệ" }).optional(),
});

export const searchVariantsQuerySchema = z.object({
  search: z.string().trim().min(2, "Nhập ít nhất 2 ký tự").max(100),
});

export const quickLookupQuerySchema = z.object({
  q: z.string().trim().min(1, "Nhập từ khóa tra cứu").max(100),
});

export const specLabelsQuerySchema = z.object({
  /** publicId danh mục (cha thì gồm cả danh mục con) */
  category: z.string().min(1),
});

const specSchema = z.object({
  label: z
    .string({ error: "Tên thông số là bắt buộc" })
    .trim()
    .min(1, "Vui lòng nhập tên thông số")
    .max(100, "Tên thông số tối đa 100 ký tự"),
  value: z
    .string({ error: "Nội dung thông số là bắt buộc" })
    .trim()
    .min(1, "Vui lòng nhập nội dung thông số")
    .max(2000, "Nội dung thông số tối đa 2000 ký tự"),
});

const storeInventorySchema = z.object({
  storeId: z.string().min(1, "Thiếu mã chi nhánh"),
  stock: z
    .number({ error: "Tồn kho chi nhánh phải là số" })
    .int("Tồn kho phải là số nguyên")
    .min(0, "Tồn kho không được âm")
    .max(1_000_000, "Tồn kho tối đa 1.000.000"),
  loadedStock: z.number().int().min(0).default(0),
});

const variantSchema = z
  .object({
    /** Bỏ trống = phiên bản mới */
    id: z.string().min(1).optional(),
    sku: z
      .string({ error: "SKU là bắt buộc" })
      .trim()
      .toUpperCase()
      .min(3, "SKU ít nhất 3 ký tự")
      .max(64, "SKU tối đa 64 ký tự")
      .regex(/^[A-Z0-9._/-]+$/, "SKU chỉ gồm chữ không dấu, số và các dấu . _ / -"),
    name: z
      .string({ error: "Tên phiên bản là bắt buộc" })
      .trim()
      .min(1, "Vui lòng nhập tên phiên bản")
      .max(255, "Tên phiên bản tối đa 255 ký tự"),
    price: money("Giá gốc", 1),
    salePrice: money("Giá khuyến mãi", 1).nullable(),
    stock: z
      .number({ error: "Tồn kho phải là số" })
      .int("Tồn kho phải là số nguyên")
      .min(0, "Tồn kho không được âm")
      .max(1_000_000, "Tồn kho tối đa 1.000.000")
      .optional(),
    /** Tồn kho lúc mở form. Lưu phần chênh lệch để không ghi đè số vừa bán trong lúc đang sửa */
    loadedStock: z.number().int().min(0).default(0),
    inventories: z.array(storeInventorySchema).optional(),
    isActive: z.boolean(),
  })
  .refine((v) => v.salePrice === null || v.salePrice < v.price, "Giá khuyến mãi phải thấp hơn giá gốc")
  .refine((v) => v.inventories !== undefined || v.stock !== undefined, "Thiếu thông tin tồn kho");

export const saveProductSchema = z
  .object({
    name: z
      .string({ error: "Tên sản phẩm là bắt buộc" })
      .trim()
      .min(3, "Tên sản phẩm ít nhất 3 ký tự")
      .max(255, "Tên sản phẩm tối đa 255 ký tự"),
    categoryId: z.string({ error: "Vui lòng chọn danh mục" }).min(1, "Vui lòng chọn danh mục"),
    brandId: z.string().min(1).nullable(),
    shortDescription: z.string().trim().max(500, "Mô tả ngắn tối đa 500 ký tự"),
    description: z.string().trim().max(200_000, "Mô tả quá dài"),
    status: z.enum(PRODUCT_STATUSES, { error: "Trạng thái không hợp lệ" }),
    images: z
      .array(
        z.object({
          id: z.string().min(1).optional(),
          url: imageUrlSchema,
        }),
      )
      .max(20, "Tối đa 20 ảnh"),
    specs: z.array(specSchema).max(100, "Tối đa 100 thông số"),
    variants: z.array(variantSchema).min(1, "Cần ít nhất 1 phiên bản").max(50, "Tối đa 50 phiên bản"),
    /** Ghi vào lịch sử kho của các phiên bản đổi tồn trong lần lưu này */
    stockNote: z.string().trim().max(255, "Lý do điều chỉnh tối đa 255 ký tự").optional(),
  })
  .refine((p) => new Set(p.variants.map((v) => v.sku)).size === p.variants.length, "Các phiên bản không được trùng SKU")
  .refine(
    (p) => new Set(p.specs.map((s) => s.label.toLowerCase())).size === p.specs.length,
    "Các thông số không được trùng tên",
  )
  .refine(
    (p) => p.status !== "ACTIVE" || p.variants.some((v) => v.isActive),
    "Sản phẩm đang bán cần ít nhất 1 phiên bản đang bán",
  );

/** Chỉ sửa tồn kho (quyền stock.adjust, không cần product.edit) */
export const adjustStockSchema = z.object({
  variants: z
    .array(z.object({ id: z.string().min(1), inventories: z.array(storeInventorySchema).min(1) }))
    .min(1, "Không có thay đổi tồn kho")
    .max(50),
  stockNote: z.string().trim().max(255, "Lý do điều chỉnh tối đa 255 ký tự").optional(),
});

export const setProductStatusSchema = z.object({
  status: z.enum(PRODUCT_STATUSES, { error: "Trạng thái không hợp lệ" }),
});

export const listStockMovementsQuerySchema = z.object({
  /** publicId phiên bản, bỏ trống = mọi phiên bản */
  variant: z.string().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export type ListStockMovementsQuery = z.infer<typeof listStockMovementsQuerySchema>;
export type ListAdminProductsQuery = z.infer<typeof listAdminProductsQuerySchema>;
export type SaveProductDto = z.infer<typeof saveProductSchema>;
export type AdjustStockDto = z.infer<typeof adjustStockSchema>;
export type SetProductStatusDto = z.infer<typeof setProductStatusSchema>;
