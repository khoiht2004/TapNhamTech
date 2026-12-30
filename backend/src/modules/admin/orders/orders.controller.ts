import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { listAdminOrdersQuerySchema, orderStatsQuerySchema, type UpdateOrderStatusDto } from "./orders.schema.js";
import { adminOrdersService } from "./orders.service.js";

type IdParams = { id: string };

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminOrdersService.list(getAuth(req).user, parseQuery(listAdminOrdersQuerySchema, req.query)));
}

export async function stats(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminOrdersService.stats(getAuth(req).user, parseQuery(orderStatsQuerySchema, req.query).period));
}

export async function detail(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await adminOrdersService.detail(getAuth(req as unknown as Request).user, req.params.id));
}

export async function updateStatus(req: Request<IdParams, {}, UpdateOrderStatusDto>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  res.success(HttpStatus.OK, await adminOrdersService.updateStatus(user, req.params.id, req.body));
}
