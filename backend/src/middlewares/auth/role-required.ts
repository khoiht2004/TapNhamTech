import type { NextFunction, Request, Response } from "express";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import type { Role } from "@generated/prisma/enums.js";

/** Dùng SAU authRequired. VD: roleRequired("ADMIN") */
export function roleRequired(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const role = req.auth?.user.role;
    if (!role || !roles.includes(role))
      throw AppError.forbidden(Messages.FORBIDDEN);
    next();
  };
}
