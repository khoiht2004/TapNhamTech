import type { Request, Response } from "express";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { getAuth, getBearerToken } from "@src/middlewares/auth/auth-required.js";
import { toPublicUser } from "@src/types/auth.js";
import { authService } from "./auth.service.js";
import type {
  ChangePasswordDto,
  LoginDto,
  RefreshTokenDto,
  RegisterDto,
  ResendVerificationDto,
  VerifyEmailDto,
} from "./auth.types.js";

// Body đã được validate() parse bằng zod trước khi tới controller

export async function register(
  req: Request<{}, {}, RegisterDto>,
  res: Response,
) {
  const user = await authService.register(req.body);
  res.success(HttpStatus.CREATED, {
    message: Messages.REGISTER_SUCCESS,
    ...user,
  });
}

export async function login(req: Request<{}, {}, LoginDto>, res: Response) {
  res.success(HttpStatus.OK, await authService.login(req.body));
}

export async function verifyEmail(
  req: Request<{}, {}, VerifyEmailDto>,
  res: Response,
) {
  await authService.verifyEmail(req.body);
  res.success(HttpStatus.OK, Messages.VERIFY_SUCCESS);
}

export async function resendVerification(
  req: Request<{}, {}, ResendVerificationDto>,
  res: Response,
) {
  await authService.resendVerification(req.body.email);
  res.success(HttpStatus.OK, Messages.RESEND_OTP_SUCCESS);
}

export async function refreshToken(
  req: Request<{}, {}, RefreshTokenDto>,
  res: Response,
) {
  res.success(HttpStatus.OK, await authService.refresh(req.body.refreshToken));
}

export function getMe(req: Request, res: Response) {
  res.success(HttpStatus.OK, toPublicUser(getAuth(req).user));
}

export async function logout(
  req: Request<{}, {}, RefreshTokenDto>,
  res: Response,
) {
  await authService.logout(req.body.refreshToken, getBearerToken(req));
  res.success(HttpStatus.OK, null);
}

export async function changePassword(
  req: Request<{}, {}, ChangePasswordDto>,
  res: Response,
) {
  const { user, accessToken } = getAuth(req);
  const tokens = await authService.changePassword(user, req.body, accessToken);
  res.success(HttpStatus.OK, { message: Messages.CHANGE_PASSWORD_SUCCESS, ...tokens });
}
