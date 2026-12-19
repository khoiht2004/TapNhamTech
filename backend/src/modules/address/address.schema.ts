import { z } from "zod";

/** Số di động VN: 10 số, bắt đầu bằng 0 (cho phép nhập có dấu cách) */
export const phoneSchema = z
  .string({ error: "Số điện thoại là bắt buộc" })
  .transform((v) => v.replace(/\s+/g, ""))
  .pipe(z.string().regex(/^0\d{9}$/, "Số điện thoại gồm 10 số, bắt đầu bằng 0"));

export const recipientNameSchema = z
  .string({ error: "Tên người nhận là bắt buộc" })
  .trim()
  .min(2, "Tên người nhận ít nhất 2 ký tự")
  .max(100, "Tên người nhận tối đa 100 ký tự");

export const saveAddressSchema = z.object({
  label: z
    .string({ error: "Tên gợi nhớ là bắt buộc" })
    .trim()
    .min(1, "Vui lòng nhập tên gợi nhớ")
    .max(50, "Tên gợi nhớ tối đa 50 ký tự"),
  recipientName: recipientNameSchema,
  phone: phoneSchema,
  provinceCode: z.string({ error: "Vui lòng chọn tỉnh/thành phố" }).min(1, "Vui lòng chọn tỉnh/thành phố"),
  wardCode: z.string({ error: "Vui lòng chọn phường/xã" }).min(1, "Vui lòng chọn phường/xã"),
  street: z
    .string({ error: "Địa chỉ cụ thể là bắt buộc" })
    .trim()
    .min(3, "Vui lòng nhập số nhà, tên đường")
    .max(255, "Địa chỉ tối đa 255 ký tự"),
  isDefault: z.boolean().default(false),
});
