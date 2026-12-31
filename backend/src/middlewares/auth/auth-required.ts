import type { NextFunction, Request, Response } from "express";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { authService } from "@src/modules/auth/auth.service.js";
import { setRequestUser } from "../request/request-context.js";

export function getBearerToken(req: Request) {
  const header = req.headers.authorization;
  return header?.startsWith("Bearer ") ? header.slice(7).trim() : null;
}

/** Cho route public (login): không bắt buộc có token, nhưng token gửi kèm đã bị thu hồi thì chặn */
export async function rejectRevokedToken(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const accessToken = getBearerToken(req);
  if (accessToken && (await authService.isTokenRevoked(accessToken))) {
    throw AppError.unauthorized(Messages.TOKEN_REVOKED);
  }
  next();
}

export async function authRequired(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const accessToken = getBearerToken(req);
  if (!accessToken) throw AppError.unauthorized(Messages.UNAUTHORIZED);

  // jwt.verify tự throw nếu sai chữ ký hoặc hết hạn → errorHandler xử lý
  const payload = authService.verifyAccessToken(accessToken);

  if (await authService.isTokenRevoked(accessToken)) {
    throw AppError.unauthorized(Messages.UNAUTHORIZED);
  }

  const user = await authService.findAuthUser({ publicId: payload.sub }, payload.iat);
  if (!user) throw AppError.unauthorized(Messages.USER_NOT_FOUND);

  req.auth = { user, accessToken, payload };
  setRequestUser(user.id);
  next();
}

/** Dùng trong controller sau authRequired: lấy auth context đã chắc chắn tồn tại */
export function getAuth(req: Request) {
  if (!req.auth) throw AppError.unauthorized(Messages.UNAUTHORIZED);
  return req.auth;
}
