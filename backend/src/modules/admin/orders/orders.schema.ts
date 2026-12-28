import { z } from "zod";
import { adminListBase } from "../admin.schema.js";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PACKING", "SHIPPING", "DELIVERED", "CANCELLED", "RETURNED"] as const;

export const listAdminOrdersQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", ...ORDER_STATUSES]).default("all"),
});

export const orderStatsQuerySchema = z.object({ period: z.enum(["day", "month", "year"]).default("day") });

export const updateOrderStatusSchema = z
  .object({
    status: z.enum(ORDER_STATUSES, { error: "Trạng thái không hợp lệ" }),
    reason: z.string().trim().max(200, "Lý do tối đa 200 ký tự").optional(),
    storeId: z.string().min(1, "Vui lòng chọn chi nhánh xuất kho").optional(),
  })
  .refine((d) => !["CANCELLED", "RETURNED"].includes(d.status) || (d.reason?.length ?? 0) >= 3, {
    message: "Vui lòng nhập lý do",
  })
  .refine((d) => d.status !== "CONFIRMED" || Boolean(d.storeId), {
    message: "Vui lòng chọn chi nhánh xuất kho",
  });

export type ListAdminOrdersQuery = z.infer<typeof listAdminOrdersQuerySchema>;
export type OrderStatsPeriod = z.infer<typeof orderStatsQuerySchema>["period"];
export type UpdateOrderStatusDto = z.infer<typeof updateOrderStatusSchema>;
