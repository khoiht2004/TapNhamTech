import type { NextFunction, Request, Response } from "express";
import { Messages } from "@src/constants/index.js";
import type { Permission } from "@src/constants/permissions.js";
import { AppError } from "@src/errors/app-error.js";

/** Dùng SAU authRequired. Có ÍT NHẤT 1 quyền trong danh sách là qua. VD: can("order.view") */
export function can(...permissions: Permission[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const owned = req.auth?.user.permissions ?? [];
    if (!permissions.some((p) => owned.includes(p))) throw AppError.forbidden(Messages.FORBIDDEN);
    next();
  };
}

export const hasPermission = (user: { permissions: Permission[] }, permission: Permission) =>
  user.permissions.includes(permission);
