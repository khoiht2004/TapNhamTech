import { z } from "zod";

/** Phần query dùng chung cho mọi danh sách trong trang quản trị */
export const adminListBase = {
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
};

export const money = (label: string, min = 0) =>
  z
    .number({ error: `${label} phải là số` })
    .int(`${label} phải là số nguyên`)
    .min(min, min > 0 ? `${label} phải lớn hơn 0` : `${label} không được âm`)
    .max(10_000_000_000, `${label} quá lớn`);

/** Ảnh seed lấy từ CellphoneS, ảnh mới tải lên Cloudinary qua /admin/uploads */
const IMAGE_HOSTS = ["res.cloudinary.com", "cdn2.cellphones.com.vn"];

export const imageUrlSchema = z
  .url("Link ảnh không hợp lệ")
  .max(191, "Link ảnh quá dài")
  .refine((url) => {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" && IMAGE_HOSTS.includes(hostname);
  }, "Ảnh phải được tải lên từ trang quản trị");

export const setActiveSchema = z.object({ isActive: z.boolean({ error: "Thiếu trạng thái" }) });

export type SetActiveDto = z.infer<typeof setActiveSchema>;

export const toPagination = (page: number, limit: number, total: number) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
