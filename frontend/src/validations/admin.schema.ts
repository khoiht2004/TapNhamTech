import { z } from "zod";
import { emailSchema, passwordSchema, phoneSchema } from "./auth.schema";

const MAX_NUMBER = 10_000_000_000;

/** Ô số bắt buộc (NumberField): null = chưa nhập. Validate xong luôn là number */
const numberInput = (label: string, min = 0) =>
  z
    .number()
    .nullable()
    .superRefine((value, ctx) => {
      const fail = (message: string) => ctx.addIssue({ code: "custom", message });
      if (value === null) fail(`Vui lòng nhập ${label.toLowerCase()}`);
      else if (value < min) fail(`${label} ít nhất là ${min}`);
      else if (value > MAX_NUMBER) fail(`${label} quá lớn`);
    })
    .transform((value) => value ?? 0);

export const closeOrderSchema = z.object({
  reason: z
    .string()
    .trim()
    .min(3, "Vui lòng nhập lý do, ít nhất 3 ký tự")
    .max(200, "Lý do tối đa 200 ký tự"),
});
export type CloseOrderForm = z.infer<typeof closeOrderSchema>;

// ─── Sản phẩm ────

const variantInventorySchema = z.object({
  storeId: z.string(),
  storeName: z.string(),
  stock: numberInput("Tồn kho chi nhánh"),
  loadedStock: z.number(),
});

const variantSchema = z
  .object({
    /** "" = phiên bản mới */
    variantId: z.string(),
    sku: z
      .string()
      .trim()
      .toUpperCase()
      .min(3, "SKU ít nhất 3 ký tự")
      .max(64, "SKU tối đa 64 ký tự")
      .regex(/^[A-Z0-9._/-]+$/, "SKU chỉ gồm chữ không dấu, số và . _ / -"),
    name: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập tên phiên bản")
      .max(255, "Tên phiên bản tối đa 255 ký tự"),
    price: numberInput("Giá gốc", 1),
    salePrice: z.number().min(1, "Giá khuyến mãi phải lớn hơn 0").nullable(),
    stock: numberInput("Tồn kho"),
    loadedStock: z.number(),
    inventories: z.array(variantInventorySchema).optional(),
    isActive: z.boolean(),
  })
  .refine((v) => v.salePrice === null || v.salePrice < v.price, {
    message: "Phải thấp hơn giá gốc",
    path: ["salePrice"],
  });

export const MAX_SPECS = 100;

/** Dòng chưa có nội dung được bỏ qua khi lưu, nên chỉ bắt lỗi dòng đã có nội dung */
const specSchema = z
  .object({
    label: z.string().trim().max(100, "Tên thông số tối đa 100 ký tự"),
    value: z.string().trim().max(2000, "Nội dung tối đa 2000 ký tự"),
  })
  .refine((s) => !s.value || s.label, { message: "Vui lòng nhập tên thông số", path: ["label"] });

export const productSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Tên sản phẩm ít nhất 3 ký tự")
      .max(255, "Tên sản phẩm tối đa 255 ký tự"),
    categoryId: z.string().min(1, "Vui lòng chọn danh mục"),
    /** NO_BRAND = không có thương hiệu */
    brandId: z.string(),
    shortDescription: z.string().trim().max(500, "Mô tả ngắn tối đa 500 ký tự"),
    description: z.string().trim().max(200_000, "Mô tả quá dài"),
    status: z.enum(["ACTIVE", "DRAFT", "HIDDEN"]),
    images: z.array(z.object({ imageId: z.string(), url: z.string() })).max(20, "Tối đa 20 ảnh"),
    specs: z.array(specSchema).max(MAX_SPECS, `Tối đa ${MAX_SPECS} thông số`),
    variants: z
      .array(variantSchema)
      .min(1, "Cần ít nhất 1 phiên bản")
      .max(50, "Tối đa 50 phiên bản"),
    stockNote: z.string().trim().max(255, "Lý do điều chỉnh tối đa 255 ký tự"),
  })
  .superRefine(({ status, specs, variants }, ctx) => {
    if (status === "ACTIVE" && !variants.some((v) => v.isActive)) {
      ctx.addIssue({
        code: "custom",
        path: ["status"],
        message: "Cần ít nhất 1 phiên bản đang bán",
      });
    }
    const labels = new Set<string>();
    specs.forEach(({ label, value }, i) => {
      if (!label || !value) return;
      const key = label.toLowerCase();
      if (labels.has(key))
        ctx.addIssue({
          code: "custom",
          path: ["specs", i, "label"],
          message: "Thông số bị trùng tên",
        });
      labels.add(key);
    });
    const skus = new Map<string, number>();
    variants.forEach(({ sku }, i) => {
      if (skus.has(sku))
        ctx.addIssue({ code: "custom", path: ["variants", i, "sku"], message: "SKU bị trùng" });
      skus.set(sku, i);
    });
  });
export type ProductFormInput = z.input<typeof productSchema>;
export type ProductFormOutput = z.output<typeof productSchema>;

export const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên danh mục ít nhất 2 ký tự")
    .max(100, "Tên danh mục tối đa 100 ký tự"),
  /** ROOT_CATEGORY = danh mục gốc */
  parentId: z.string(),
  imageUrl: z.string().nullable(),
});
export type CategoryForm = z.infer<typeof categorySchema>;

export const brandSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên thương hiệu ít nhất 2 ký tự")
    .max(100, "Tên thương hiệu tối đa 100 ký tự"),
  logoUrl: z.string().nullable(),
});
export type BrandForm = z.infer<typeof brandSchema>;

// ─── Flash sale ────

const timeSchema = z.string().regex(/^\d{2}:\d{2}$/, "Vui lòng chọn giờ");

export const flashSaleSchema = z
  .object({
    name: z.string().trim().min(3, "Tên đợt ít nhất 3 ký tự").max(100, "Tên đợt tối đa 100 ký tự"),
    description: z.string().trim().max(150, "Mô tả tối đa 150 ký tự"),
    startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu"),
    startTime: timeSchema,
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc"),
    endTime: timeSchema,
  })
  .refine((d) => `${d.startDate}T${d.startTime}` < `${d.endDate}T${d.endTime}`, {
    message: "Phải sau thời gian bắt đầu",
    path: ["endDate"],
  });
export type FlashSaleForm = z.infer<typeof flashSaleSchema>;

export const flashSaleItemSchema = z.object({
  variantId: z.string().min(1, "Vui lòng chọn sản phẩm"),
  salePrice: numberInput("Giá flash sale", 1),
  quantity: numberInput("Số suất", 1),
});
export type FlashSaleItemInput = z.input<typeof flashSaleItemSchema>;
export type FlashSaleItemOutput = z.output<typeof flashSaleItemSchema>;

// ─── Coupon ────

export const couponSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{3,50}$/, "Từ 3 đến 50 chữ không dấu hoặc số, viết liền"),
    description: z.string().trim().max(255, "Mô tả tối đa 255 ký tự"),
    type: z.enum(["PERCENT", "FIXED"]),
    value: numberInput("Mức giảm", 1),
    minOrderValue: numberInput("Đơn tối thiểu"),
    /** Bỏ trống = không giới hạn */
    maxDiscount: z.number().min(1, "Giảm tối đa phải lớn hơn 0").nullable(),
    usageLimit: z.number().min(1, "Ít nhất 1 lượt").max(10_000_000, "Số lượt quá lớn").nullable(),
    perUserLimit: numberInput("Lượt mỗi khách", 1),
    audience: z.enum(["ALL", "NEW_CUSTOMER"]),
    startDate: z.string().min(1, "Vui lòng chọn ngày bắt đầu"),
    endDate: z.string().min(1, "Vui lòng chọn ngày kết thúc"),
  })
  .refine((c) => c.type !== "PERCENT" || c.value <= 100, {
    message: "Tối đa 100%",
    path: ["value"],
  })
  .refine((c) => c.startDate <= c.endDate, { message: "Phải sau ngày bắt đầu", path: ["endDate"] });
export type CouponFormInput = z.input<typeof couponSchema>;
export type CouponFormOutput = z.output<typeof couponSchema>;

// ─── Người dùng ────

const userBase = {
  name: z.string().trim().min(2, "Họ tên ít nhất 2 ký tự").max(100, "Họ tên tối đa 100 ký tự"),
  phone: phoneSchema,
  roleIds: z.array(z.string()),
  storeIds: z.array(z.string()),
};

export const createUserSchema = z.object({
  ...userBase,
  email: emailSchema,
  password: passwordSchema,
});
/** Sửa: email và mật khẩu không đổi được ở đây nên không kiểm tra */
export const updateUserSchema = z.object({ ...userBase, email: z.string(), password: z.string() });
export type UserForm = z.infer<typeof createUserSchema>;

// ─── Cửa hàng ────

const hotline = z
  .string()
  .trim()
  .regex(/^[0-9][0-9 .]{6,19}$/, "Chỉ gồm số và dấu cách, từ 7 đến 20 ký tự");

export const storeInfoSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên cửa hàng")
    .max(100, "Tên cửa hàng tối đa 100 ký tự"),
  shortName: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên viết tắt")
    .max(20, "Tên viết tắt tối đa 20 ký tự"),
  tagline: z.string().trim().min(1, "Vui lòng nhập slogan").max(150, "Slogan tối đa 150 ký tự"),
  email: emailSchema,
  salesHotline: hotline,
  supportHotline: hotline,
  complaintHotline: hotline,
  openingHours: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập giờ mở cửa")
    .max(100, "Giờ mở cửa tối đa 100 ký tự"),
});
export type StoreInfoForm = z.infer<typeof storeInfoSchema>;

export const branchSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên chi nhánh")
    .max(100, "Tên chi nhánh tối đa 100 ký tự"),
  street: z
    .string()
    .trim()
    .min(3, "Vui lòng nhập số nhà, tên đường")
    .max(255, "Địa chỉ tối đa 255 ký tự"),
  provinceCode: z.string().min(1, "Vui lòng chọn tỉnh/thành phố"),
  wardCode: z.string().min(1, "Vui lòng chọn phường/xã"),
});
export type BranchForm = z.infer<typeof branchSchema>;

// ─── Vai trò ────

export const roleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên vai trò ít nhất 2 ký tự")
    .max(100, "Tên vai trò tối đa 100 ký tự"),
  description: z.string().trim().max(255, "Mô tả tối đa 255 ký tự"),
  permissions: z.array(z.string()).min(1, "Chọn ít nhất 1 quyền"),
});
export type RoleForm = z.infer<typeof roleSchema>;
