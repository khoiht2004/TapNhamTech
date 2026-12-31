import { z } from "zod";
import { money } from "../admin.schema.js";

const dateTime = (label: string) =>
  z.iso.datetime({ offset: true, error: `${label} không hợp lệ` }).transform((v) => new Date(v));

export const saveFlashSaleSchema = z
  .object({
    name: z
      .string({ error: "Tên đợt là bắt buộc" })
      .trim()
      .min(3, "Tên đợt ít nhất 3 ký tự")
      .max(100, "Tên đợt tối đa 100 ký tự"),
    description: z
      .string()
      .trim()
      .max(150, "Mô tả tối đa 150 ký tự")
      .optional()
      .transform((v) => v || null), // để trống → null, thanh promo không hiện
    startsAt: dateTime("Thời gian bắt đầu"),
    endsAt: dateTime("Thời gian kết thúc"),
  })
  .refine((d) => d.startsAt < d.endsAt, "Thời gian kết thúc phải sau thời gian bắt đầu");

const itemBase = {
  salePrice: money("Giá flash sale", 1),
  quantity: z
    .number({ error: "Số suất phải là số" })
    .int("Số suất phải là số nguyên")
    .min(1, "Số suất ít nhất là 1")
    .max(100_000, "Số suất tối đa 100.000"),
};

export const addFlashSaleItemSchema = z.object({
  variantId: z.string({ error: "Vui lòng chọn sản phẩm" }).min(1, "Vui lòng chọn sản phẩm"),
  ...itemBase,
});

export const updateFlashSaleItemSchema = z.object(itemBase);

export type SaveFlashSaleDto = z.infer<typeof saveFlashSaleSchema>;
export type AddFlashSaleItemDto = z.infer<typeof addFlashSaleItemSchema>;
export type UpdateFlashSaleItemDto = z.infer<typeof updateFlashSaleItemSchema>;
