import type { Request, Response } from "express";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { getAuth } from "@src/middlewares/index.js";
import type { UpdateProfileDto } from "./user.schema.js";
import { userService } from "./user.service.js";

export async function updateProfile(req: Request<{}, {}, UpdateProfileDto>, res: Response) {
  res.success(HttpStatus.OK, await userService.updateProfile(getAuth(req as Request).user, req.body));
}

export async function updateAvatar(req: Request, res: Response) {
  if (!req.file) throw AppError.badRequest(Messages.FILE_REQUIRED);
  res.success(HttpStatus.OK, await userService.setAvatar(getAuth(req).user, req.file.path));
}

export async function removeAvatar(req: Request, res: Response) {
  res.success(HttpStatus.OK, await userService.setAvatar(getAuth(req).user, null));
}
