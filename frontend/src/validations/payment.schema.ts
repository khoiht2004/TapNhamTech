import { z } from "zod";
import { recipientNameSchema } from "./account.schema";
import { phoneSchema } from "./auth.schema";

const note = z.string().trim().max(500, "Ghi chú tối đa 500 ký tự");

/** Giao tận nơi: người nhận nằm trong địa chỉ đã chọn, không kiểm tra 2 ô này */
export const homeDeliverySchema = z.object({ note, recipientName: z.string(), phone: z.string() });

export const storePickupSchema = z.object({ note, recipientName: recipientNameSchema, phone: phoneSchema });

export type PaymentForm = z.infer<typeof homeDeliverySchema>;
