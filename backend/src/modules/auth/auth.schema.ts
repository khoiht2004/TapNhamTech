import { z } from "zod";

export const emailSchema = z
  .string({ error: "Email là bắt buộc" })
  .trim()
  .toLowerCase()
  .pipe(z.email("Email không đúng định dạng"));

export const passwordSchema = z
  .string({ error: "Mật khẩu là bắt buộc" })
  .min(8, "Mật khẩu phải tối thiểu 8 ký tự")
  .refine(
    (val) => /[a-zA-Z]/.test(val) && /[0-9]/.test(val),
    "Mật khẩu phải có ít nhất 1 chữ cái và 1 chữ số",
  );

export const registerSchema = z.object({
  name: z.string({ error: "Tên là bắt buộc" }).trim().min(2, "Tên ít nhất 2 ký tự"),
  email: emailSchema,
  // Số di động VN: 10 số, bắt đầu bằng 0 (cho phép nhập có dấu cách)
  phone: z
    .string()
    .trim()
    .transform((v) => v.replace(/\s+/g, ""))
    .pipe(z.string().regex(/^0\d{9}$/, "Số điện thoại không hợp lệ"))
    .optional(),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ error: "Vui lòng nhập mật khẩu" }).min(1, "Vui lòng nhập mật khẩu"),
});

export const verifyEmailSchema = z.object({
  email: emailSchema,
  code: z.string({ error: "Mã xác thực là bắt buộc" }).regex(/^\d{6}$/, "Mã xác thực gồm 6 chữ số"),
});

export const resendVerificationSchema = z.object({
  email: emailSchema,
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string({ error: "Refresh token là bắt buộc" }).min(1, "Refresh token là bắt buộc"),
});

export const changePasswordSchema = z
  .object({
    oldPassword: z.string({ error: "Vui lòng nhập mật khẩu hiện tại" }).min(1, "Vui lòng nhập mật khẩu hiện tại"),
    newPassword: passwordSchema,
    confirmPassword: z.string({ error: "Vui lòng xác nhận mật khẩu" }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Xác nhận mật khẩu không khớp",
    path: ["confirmPassword"],
  })
  .refine((data) => data.newPassword !== data.oldPassword, {
    message: "Mật khẩu mới phải khác mật khẩu cũ",
    path: ["newPassword"],
  });
