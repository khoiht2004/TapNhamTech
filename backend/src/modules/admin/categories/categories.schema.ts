import { z } from "zod";
import { imageUrlSchema } from "../admin.schema.js";

export const saveCategorySchema = z.object({
  name: z
    .string({ error: "Tên danh mục là bắt buộc" })
    .trim()
    .min(2, "Tên danh mục ít nhất 2 ký tự")
    .max(100, "Tên danh mục tối đa 100 ký tự"),
  /** null = danh mục gốc */
  parentId: z.string().min(1).nullable().default(null),
  imageUrl: imageUrlSchema.nullable().default(null),
});

export type SaveCategoryDto = z.infer<typeof saveCategorySchema>;
