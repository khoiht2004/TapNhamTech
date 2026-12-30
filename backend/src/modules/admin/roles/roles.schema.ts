import { z } from "zod";
import { isPermission } from "@src/constants/permissions.js";

export const saveRoleSchema = z.object({
  name: z
    .string({ error: "Tên vai trò là bắt buộc" })
    .trim()
    .min(2, "Tên vai trò ít nhất 2 ký tự")
    .max(100, "Tên vai trò tối đa 100 ký tự"),
  description: z.string().trim().max(255, "Mô tả tối đa 255 ký tự").optional().nullable(),
  permissions: z
    .array(z.string().refine(isPermission, "Quyền không hợp lệ"))
    .min(1, "Chọn ít nhất 1 quyền"),
});

export type SaveRoleDto = z.infer<typeof saveRoleSchema>;
