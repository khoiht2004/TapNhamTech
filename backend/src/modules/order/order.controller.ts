import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { storeService } from "@src/modules/store/store.service.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { couponService } from "./coupon.service.js";
import { listOrdersQuerySchema, type CreateOrderDto, type PreviewOrderDto } from "./order.schema.js";
import { orderService } from "./order.service.js";

type IdParams = { id: string };
const userIdOf = (req: unknown) => getAuth(req as Request).user.id;

export async function getStores(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await storeService.listActive());
}

export async function getCoupons(req: Request, res: Response) {
  res.success(HttpStatus.OK, await couponService.listAvailable(userIdOf(req)));
}

export async function preview(req: Request<{}, {}, PreviewOrderDto>, res: Response) {
  res.success(HttpStatus.OK, await orderService.preview(userIdOf(req), req.body));
}

export async function create(req: Request<{}, {}, CreateOrderDto>, res: Response) {
  res.success(HttpStatus.CREATED, await orderService.create(userIdOf(req), req.body));
}

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await orderService.list(userIdOf(req), parseQuery(listOrdersQuerySchema, req.query)));
}

export async function detail(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await orderService.detail(userIdOf(req), req.params.id));
}

export async function cancel(req: Request<IdParams, {}, { reason: string }>, res: Response) {
  res.success(HttpStatus.OK, await orderService.cancel(userIdOf(req), req.params.id, req.body.reason));
}

export async function reorder(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await orderService.reorder(userIdOf(req), req.params.id));
}
