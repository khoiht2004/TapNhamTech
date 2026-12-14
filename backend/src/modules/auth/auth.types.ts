import type { z } from "zod";
import type {
  changePasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "./auth.schema.js";

// DTO suy ra trực tiếp từ zod schema → không phải khai báo 2 lần
export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
export type VerifyEmailDto = z.infer<typeof verifyEmailSchema>;
export type ResendVerificationDto = z.infer<typeof resendVerificationSchema>;
export type RefreshTokenDto = z.infer<typeof refreshTokenSchema>;
export type ChangePasswordDto = z.infer<typeof changePasswordSchema>;

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  /** Unix timestamp (giây) khi access token hết hạn */
  expiredAt: number;
};
