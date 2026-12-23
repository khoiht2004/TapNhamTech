import { z } from "zod";
import { imageUrlSchema } from "../admin.schema.js";

export const saveBrandSchema = z.object({
  name: z
    .string({ error: "Tên thương hiệu là bắt buộc" })
    .trim()
    .min(2, "Tên thương hiệu ít nhất 2 ký tự")
    .max(100, "Tên thương hiệu tối đa 100 ký tự"),
  logoUrl: imageUrlSchema.nullable().default(null),
});

export type SaveBrandDto = z.infer<typeof saveBrandSchema>;
