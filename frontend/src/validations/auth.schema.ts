import { z } from "zod";

// Rule khớp với backend (src/modules/auth/auth.schema.ts)

const emailSchema = z
  .string()
  .trim()
  .min(1, "Vui lòng nhập email")
  .pipe(z.email("Email không đúng định dạng"));

const passwordSchema = z
  .string()
  .min(8, "Mật khẩu phải tối thiểu 8 ký tự")
  .refine(
    (val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val),
    "Mật khẩu phải có ít nhất 1 chữ cái và 1 chữ số",
  );

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Tên ít nhất 2 ký tự"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Vui lòng nhập mật khẩu"),
});

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: z.string().regex(/^\d{6}$/, "Mã xác thực gồm 6 chữ số"),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Vui lòng xác nhận mật khẩu"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Xác nhận mật khẩu không khớp",
    path: ["confirmPassword"],
  })
  .refine((d) => d.newPassword !== d.oldPassword, {
    message: "Mật khẩu mới phải khác mật khẩu cũ",
    path: ["newPassword"],
  });

export type RegisterForm = z.infer<typeof registerSchema>;
export type LoginForm = z.infer<typeof loginSchema>;
export type VerifyEmailForm = z.infer<typeof verifyEmailSchema>;
export type ChangePasswordForm = z.infer<typeof changePasswordSchema>;
