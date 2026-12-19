import { z } from "zod";
import { phoneSchema } from "./auth.schema";

export const recipientNameSchema = z
  .string()
  .trim()
  .min(2, "Tên người nhận ít nhất 2 ký tự")
  .max(100, "Tên người nhận tối đa 100 ký tự");

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Vui lòng nhập tên gợi nhớ").max(50, "Tên gợi nhớ tối đa 50 ký tự"),
  recipientName: recipientNameSchema,
  phone: phoneSchema,
  provinceCode: z.string().min(1, "Vui lòng chọn tỉnh/thành phố"),
  wardCode: z.string().min(1, "Vui lòng chọn phường/xã"),
  street: z.string().trim().min(3, "Vui lòng nhập số nhà, tên đường").max(255, "Địa chỉ tối đa 255 ký tự"),
  isDefault: z.boolean(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Họ tên ít nhất 2 ký tự").max(100, "Họ tên tối đa 100 ký tự"),
  phone: phoneSchema,
  /** "" = chưa nhập */
  birthday: z
    .string()
    .refine((v) => v === "" || (v >= "1900-01-01" && new Date(v) < new Date()), "Ngày sinh không hợp lệ"),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).nullable(),
});

export type AddressForm = z.infer<typeof addressSchema>;
export type ProfileForm = z.infer<typeof profileSchema>;
