import { rateLimit, type Options } from "express-rate-limit";
import { HttpStatus, Messages } from "@src/constants/index.js";

const baseOptions: Partial<Options> = {
  standardHeaders: "draft-8",
  legacyHeaders: false,
  handler: (_req, res) =>
    res.error(HttpStatus.TOO_MANY_REQUESTS, Messages.TOO_MANY_REQUESTS),
};

/** Limit chung cho toàn bộ API */
export const apiRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 600, // mỗi trang gọi 5-8 API, đổi số lượng giỏ hàng cũng là 1 request
});

/** Limit chặt cho các route nhạy cảm: login, register, gửi OTP */
export const authRateLimiter = rateLimit({
  ...baseOptions,
  windowMs: 15 * 60 * 1000, // 15 phút
  limit: 10,
});
