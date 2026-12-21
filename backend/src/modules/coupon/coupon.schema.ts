import { z } from "zod";

export const saveCouponSchema = z.object({
  code: z
    .string({ error: "Vui lòng nhập mã" })
    .trim()
    .min(1, "Vui lòng nhập mã")
    .max(50, "Mã tối đa 50 ký tự")
    .transform((v) => v.toUpperCase()),
});

export type SaveCouponDto = z.infer<typeof saveCouponSchema>;
