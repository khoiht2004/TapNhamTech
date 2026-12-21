import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import type { SaveCouponDto } from "./coupon.schema.js";
import { couponWalletService } from "./coupon-wallet.service.js";

export async function getMine(req: Request, res: Response) {
  res.success(HttpStatus.OK, await couponWalletService.list(getAuth(req).user.id));
}

export async function save(req: Request<{}, {}, SaveCouponDto>, res: Response) {
  const userId = getAuth(req as unknown as Request).user.id;
  res.success(HttpStatus.CREATED, await couponWalletService.save(userId, req.body.code));
}
