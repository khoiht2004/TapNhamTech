import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import type { SetActiveDto } from "../admin.schema.js";
import { listAdminCouponsQuerySchema, type SaveCouponDto } from "./coupons.schema.js";
import { adminCouponsService } from "./coupons.service.js";

type IdParams = { id: string };

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminCouponsService.list(parseQuery(listAdminCouponsQuerySchema, req.query)));
}

export async function create(req: Request<{}, {}, SaveCouponDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminCouponsService.create(req.body));
}

export async function update(req: Request<IdParams, {}, SaveCouponDto>, res: Response) {
  res.success(HttpStatus.OK, await adminCouponsService.update(req.params.id, req.body));
}

export async function setActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  await adminCouponsService.setActive(req.params.id, req.body.isActive);
  res.success(HttpStatus.OK, null);
}
