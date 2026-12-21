import { z } from "zod";
import { adminListBase, money } from "../admin.schema.js";

export const listAdminCouponsQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", "running", "upcoming", "ended", "paused"]).default("all"),
});

export const saveCouponSchema = z
  .object({
    code: z
      .string({ error: "Mã coupon là bắt buộc" })
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{3,50}$/, "Mã gồm 3 đến 50 chữ không dấu hoặc số, viết liền"),
    description: z.string().trim().max(255, "Mô tả tối đa 255 ký tự"),
    type: z.enum(["PERCENT", "FIXED"], { error: "Loại giảm giá không hợp lệ" }),
    value: money("Mức giảm", 1),
    minOrderValue: money("Đơn tối thiểu"),
    /** Chỉ dùng cho PERCENT */
    maxDiscount: money("Giảm tối đa", 1).nullable(),
    /** null = không giới hạn */
    usageLimit: z
      .number({ error: "Số lượt phát hành phải là số" })
      .int("Số lượt phát hành phải là số nguyên")
      .min(1, "Số lượt phát hành ít nhất là 1")
      .max(10_000_000, "Số lượt phát hành quá lớn")
      .nullable(),
    perUserLimit: z
      .number({ error: "Lượt mỗi khách phải là số" })
      .int("Lượt mỗi khách phải là số nguyên")
      .min(1, "Mỗi khách ít nhất 1 lượt")
      .max(1000, "Mỗi khách tối đa 1.000 lượt"),
    audience: z.enum(["ALL", "NEW_CUSTOMER"], { error: "Nhóm áp dụng không hợp lệ" }),
    /** Ngày theo giờ Việt Nam, áp dụng hết ngày kết thúc */
    startDate: z.iso.date("Ngày bắt đầu không hợp lệ"),
    endDate: z.iso.date("Ngày kết thúc không hợp lệ"),
  })
  .refine((c) => c.type !== "PERCENT" || c.value <= 100, "Mức giảm theo phần trăm tối đa 100")
  .refine((c) => c.startDate <= c.endDate, "Ngày kết thúc phải sau ngày bắt đầu");

export type ListAdminCouponsQuery = z.infer<typeof listAdminCouponsQuerySchema>;
export type SaveCouponDto = z.infer<typeof saveCouponSchema>;
