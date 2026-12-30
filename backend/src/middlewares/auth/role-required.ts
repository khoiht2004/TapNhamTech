import type { NextFunction, Request, Response } from "express";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import type { AccountType } from "@src/modules/user/account-type.js";

/** Dùng SAU authRequired, chặn theo loại tài khoản. VD: roleRequired("ADMIN", "STAFF"). Quyền chi tiết dùng can() */
export function roleRequired(...types: AccountType[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const type = req.auth?.user.accountType;
    if (!type || !types.includes(type)) throw AppError.forbidden(Messages.FORBIDDEN);
    next();
  };
}
