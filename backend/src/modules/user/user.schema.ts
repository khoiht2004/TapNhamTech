import { z } from "zod";
import { phoneSchema } from "@src/modules/address/address.schema.js";

export const updateProfileSchema = z.object({
  name: z
    .string({ error: "Họ tên là bắt buộc" })
    .trim()
    .min(2, "Họ tên ít nhất 2 ký tự")
    .max(100, "Họ tên tối đa 100 ký tự"),
  phone: phoneSchema,
  birthday: z.iso
    .date("Ngày sinh không hợp lệ")
    .refine((v) => v >= "1900-01-01" && new Date(v) < new Date(), "Ngày sinh không hợp lệ")
    .nullable(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"], { error: "Giới tính không hợp lệ" }).nullable(),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
