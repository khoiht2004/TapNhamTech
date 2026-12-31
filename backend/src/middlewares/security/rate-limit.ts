import type { Request } from "express";
import { ipKeyGenerator, rateLimit, type Options } from "express-rate-limit";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { authService } from "@src/modules/auth/auth.service.js";
import { getBearerToken } from "../auth/auth-required.js";

const WINDOW_15M = 15 * 60 * 1000;

const baseOptions: Partial<Options> = {
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) =>
    res.error(HttpStatus.TOO_MANY_REQUESTS, Messages.TOO_MANY_REQUESTS),
};

/** IP đã gom dải /64 cho IPv6, tránh lách limit bằng cách đổi địa chỉ trong cùng dải */
const ipKey = (req: Request) => ipKeyGenerator(req.ip ?? "");

/** Email trong body (chạy trước validate nên tự chuẩn hoá) */
const emailOf = (req: Request) => {
  const email: unknown = req.body?.email;
  return typeof email === "string" ? email.trim().toLowerCase() : "";
};

/**
 * Đã đăng nhập → đếm theo user (2 người chung wifi không ảnh hưởng nhau).
 * Chỉ verify chữ ký JWT, không đụng DB; token sai/hết hạn thì quay về IP.
 */
const userOrIpKey = (req: Request) => {
  const token = getBearerToken(req);
  if (token) {
    try {
      return `u:${authService.verifyAccessToken(token).sub}`;
    } catch {
      // token lỗi: để route xử lý, ở đây chỉ đếm theo IP
    }
  }
  return `ip:${ipKey(req)}`;
};

/** Limit chung cho toàn bộ API */
export const apiRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: WINDOW_15M,
  limit: 600, // mỗi trang gọi 5-8 API, đổi số lượng giỏ hàng cũng là 1 request
  keyGenerator: userOrIpKey,
});

/** Login lớp 1: theo IP + email, chỉ đếm lần sai → A nhập sai không khoá B dùng chung wifi */
export const loginAccountRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: WINDOW_15M,
  limit: 5,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKey(req)}:${emailOf(req)}`,
});

/** Lớp IP nới rộng: chặn 1 máy thử hàng loạt email, đủ rộng cho cả văn phòng/gia đình */
export const authIpRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: WINDOW_15M,
  limit: 100,
  keyGenerator: ipKey,
});

/** Route gửi mail (đăng ký, gửi lại xác thực): chống spam vào hộp thư của 1 người */
export const emailSendRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: 60 * 60 * 1000,
  limit: 3,
  keyGenerator: (req) => `mail:${emailOf(req)}`,
  skip: (req) => !emailOf(req), // thiếu email thì để validate trả lỗi
});
