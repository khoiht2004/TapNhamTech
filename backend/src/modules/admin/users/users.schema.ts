import { z } from "zod";
import { phoneSchema } from "@src/modules/address/address.schema.js";
import { emailSchema, passwordSchema } from "@src/modules/auth/auth.schema.js";
import { adminListBase } from "../admin.schema.js";

export const listUsersQuerySchema = z.object({
  ...adminListBase,
  group: z.enum(["all", "staff", "customer", "locked"]).default("all"),
});

const userBase = {
  name: z
    .string({ error: "Họ tên là bắt buộc" })
    .trim()
    .min(2, "Họ tên ít nhất 2 ký tự")
    .max(100, "Họ tên tối đa 100 ký tự"),
  phone: phoneSchema,
  role: z.enum(["ADMIN", "STAFF", "USER"], { error: "Vai trò không hợp lệ" }),
};

export const createUserSchema = z.object({ ...userBase, email: emailSchema, password: passwordSchema });
export const updateUserSchema = z.object(userBase);

export type ListUsersQuery = z.infer<typeof listUsersQuerySchema>;
export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
