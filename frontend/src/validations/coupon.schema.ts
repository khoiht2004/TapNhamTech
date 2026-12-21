import { z } from "zod";

export const saveCouponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập mã")
    .max(50, "Mã tối đa 50 ký tự")
    .transform((v) => v.toUpperCase()),
});

export type SaveCouponForm = z.infer<typeof saveCouponSchema>;
