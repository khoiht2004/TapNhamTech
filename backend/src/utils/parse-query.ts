import type { z } from "zod";
import { AppError } from "@src/errors/app-error.js";

/** Express 5: req.query là read-only nên parse ngay tại controller để lấy giá trị đã ép kiểu */
export function parseQuery<T extends z.ZodType>(schema: T, query: unknown): z.infer<T> {
  const result = schema.safeParse(query);
  if (!result.success) {
    throw AppError.badRequest(result.error.issues[0]?.message ?? "Tham số không hợp lệ");
  }
  return result.data;
}
