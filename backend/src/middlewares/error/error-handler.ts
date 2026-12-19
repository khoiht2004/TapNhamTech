import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import { isProduction } from "@src/config/env.js";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { Prisma } from "@generated/prisma/client.js";

/**
 * Error handler duy nhất của app (gộp exceptionHandler + handleMulterError cũ).
 * Express 5 tự chuyển lỗi của async handler về đây, không cần try/catch.
 */
export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (error instanceof AppError) {
    return res.error(error.status, error.message);
  }

  // Trùng unique khi 2 request chạy cùng lúc, cùng lọt qua bước kiểm tra trong service
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
    return res.error(HttpStatus.CONFLICT, Messages.DUPLICATED);
  }

  // TokenExpiredError kế thừa JsonWebTokenError → phải check trước
  if (error instanceof jwt.TokenExpiredError) {
    return res.error(HttpStatus.UNAUTHORIZED, Messages.TOKEN_EXPIRED);
  }
  if (error instanceof jwt.JsonWebTokenError) {
    return res.error(HttpStatus.UNAUTHORIZED, Messages.UNAUTHORIZED);
  }

  // Body JSON sai cú pháp (do express.json throw)
  if (isBodyParseError(error)) {
    return res.error(HttpStatus.BAD_REQUEST, Messages.INVALID_JSON);
  }

  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? Messages.FILE_TOO_LARGE
        : error.message;
    return res.error(HttpStatus.BAD_REQUEST, message);
  }

  console.error(error);
  const message =
    !isProduction && error instanceof Error
      ? error.message
      : Messages.INTERNAL_ERROR;
  return res.error(HttpStatus.INTERNAL_SERVER_ERROR, message);
}

function isBodyParseError(error: unknown) {
  return (
    error instanceof SyntaxError &&
    (error as SyntaxError & { type?: string }).type === "entity.parse.failed"
  );
}
