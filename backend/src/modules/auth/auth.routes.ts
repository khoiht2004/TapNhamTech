import { Router } from "express";
import {
  authIpRateLimiter,
  authRequired,
  emailSendRateLimiter,
  loginAccountRateLimiter,
  rejectRevokedToken,
  validate,
} from "@src/middlewares/index.js";
import * as controller from "./auth.controller.js";
import {
  changePasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "./auth.schema.js";

const router = Router();

// PUBLIC
router.post(
  "/register",
  authIpRateLimiter,
  emailSendRateLimiter,
  validate(registerSchema),
  controller.register,
);
router.post(
  "/login",
  authIpRateLimiter,
  loginAccountRateLimiter,
  rejectRevokedToken,
  validate(loginSchema),
  controller.login,
);
router.post(
  "/refresh-token",
  validate(refreshTokenSchema),
  controller.refreshToken,
);
router.post(
  "/verify-email",
  authIpRateLimiter,
  validate(verifyEmailSchema),
  controller.verifyEmail,
);
router.post(
  "/resend-verification",
  authIpRateLimiter,
  emailSendRateLimiter,
  validate(resendVerificationSchema),
  controller.resendVerification,
);
// Không dùng authRequired: access token hết hạn vẫn phải logout được
router.post("/logout", validate(refreshTokenSchema), controller.logout);

// PROTECTED
router.get("/me", authRequired, controller.getMe);
router.post(
  "/change-password",
  authRequired,
  validate(changePasswordSchema),
  controller.changePassword,
);

export default router;
