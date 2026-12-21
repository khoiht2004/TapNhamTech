import { z } from "zod";

const text = (label: string, max: number, min = 1) =>
  z
    .string({ error: `${label} là bắt buộc` })
    .trim()
    .min(min, `Vui lòng nhập ${label.toLowerCase()}`)
    .max(max, `${label} tối đa ${max} ký tự`);

const hotline = (label: string) =>
  text(label, 20).regex(/^[0-9][0-9 .]{6,}$/, `${label} chỉ gồm số và dấu cách`);

export const updateStoreInfoSchema = z.object({
  name: text("Tên cửa hàng", 100),
  shortName: text("Tên viết tắt", 20),
  tagline: text("Slogan", 150),
  email: z.string({ error: "Email là bắt buộc" }).trim().toLowerCase().pipe(z.email("Email không đúng định dạng").max(150)),
  salesHotline: hotline("Hotline mua hàng"),
  supportHotline: hotline("Hotline kỹ thuật"),
  complaintHotline: hotline("Hotline khiếu nại"),
  openingHours: text("Giờ mở cửa", 100),
});

export const saveStoreSchema = z.object({
  name: text("Tên chi nhánh", 100),
  street: text("Số nhà, tên đường", 255, 3),
  provinceCode: text("Tỉnh/thành phố", 10),
  wardCode: text("Phường/xã", 10),
});

export type UpdateStoreInfoDto = z.infer<typeof updateStoreInfoSchema>;
export type SaveStoreDto = z.infer<typeof saveStoreSchema>;
