import { z } from "zod";
import { MAX_QUANTITY_PER_LINE } from "@src/constants/index.js";

export const quantitySchema = z
  .number({ error: "Số lượng không hợp lệ" })
  .int("Số lượng không hợp lệ")
  .min(1, "Số lượng ít nhất là 1")
  .max(MAX_QUANTITY_PER_LINE, `Mỗi sản phẩm mua tối đa ${MAX_QUANTITY_PER_LINE} cái`);

/** Gửi variantId (trang chi tiết) hoặc productId (thẻ sản phẩm → lấy phiên bản mặc định) */
export const addCartItemSchema = z
  .object({
    variantId: z.string().optional(),
    productId: z.string().optional(),
    quantity: quantitySchema.default(1),
  })
  .refine((d) => Boolean(d.variantId) !== Boolean(d.productId), "Cần đúng 1 trong 2: variantId hoặc productId");

export const updateCartItemSchema = z.object({ quantity: quantitySchema });

export type AddCartItemDto = z.infer<typeof addCartItemSchema>;
export type UpdateCartItemDto = z.infer<typeof updateCartItemSchema>;
