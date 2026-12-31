import { z } from "zod";
import { phoneSchema, recipientNameSchema } from "@src/modules/address/address.schema.js";
import { quantitySchema } from "@src/modules/cart/cart.schema.js";

/** Có items = "Mua ngay" đúng các món đó; không có = đặt toàn bộ giỏ hàng */
const checkoutBase = {
  items: z
    .array(z.object({ variantId: z.string().min(1), quantity: quantitySchema }))
    .min(1)
    .max(20)
    .refine((items) => new Set(items.map((i) => i.variantId)).size === items.length, "Sản phẩm bị trùng")
    .optional(),
  couponCode: z
    .string()
    .trim()
    .max(50)
    .transform((v) => v.toUpperCase())
    .optional(),
};

const deliveryMethodSchema = z.enum(["HOME", "STORE"], { error: "Hình thức nhận hàng không hợp lệ" });

export const previewOrderSchema = z.object({ ...checkoutBase, deliveryMethod: deliveryMethodSchema });

const orderBase = z.object({
  ...checkoutBase,
  paymentMethod: z.enum(["COD", "BANK_TRANSFER"], { error: "Phương thức thanh toán không hợp lệ" }),
  note: z.string().trim().max(500, "Ghi chú tối đa 500 ký tự").optional(),
  /** Tổng tiền khách đang thấy; lệch với giá hiện tại thì không tạo đơn */
  expectedTotal: z.number({ error: "Thiếu tổng tiền" }),
});

export const createOrderSchema = z.discriminatedUnion(
  "deliveryMethod",
  [
    orderBase.extend({
      deliveryMethod: z.literal("HOME"),
      addressId: z.string({ error: "Vui lòng chọn địa chỉ nhận hàng" }).min(1, "Vui lòng chọn địa chỉ nhận hàng"),
    }),
    orderBase.extend({
      deliveryMethod: z.literal("STORE"),
      storeId: z.string({ error: "Vui lòng chọn cửa hàng" }).min(1, "Vui lòng chọn cửa hàng"),
      recipientName: recipientNameSchema,
      phone: phoneSchema,
    }),
  ],
  { error: "Hình thức nhận hàng không hợp lệ" },
);

export const sandboxTransferSchema = z.object({
  mode: z.enum(["full", "half"], { error: "Kiểu chuyển khoản thử không hợp lệ" }),
});

export const cancelOrderSchema = z.object({
  reason: z
    .string({ error: "Vui lòng chọn lý do hủy" })
    .trim()
    .min(3, "Vui lòng chọn lý do hủy")
    .max(200, "Lý do tối đa 200 ký tự"),
});

export const listOrdersQuerySchema = z.object({
  status: z.enum(["all", "pending", "processing", "shipping", "completed", "cancelled"]).default("all"),
  search: z
    .string()
    .trim()
    .max(100)
    .transform((v) => v.replace(/^#/, ""))
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type PreviewOrderDto = z.infer<typeof previewOrderSchema>;
export type CreateOrderDto = z.infer<typeof createOrderSchema>;
export type ListOrdersQuery = z.infer<typeof listOrdersQuerySchema>;
