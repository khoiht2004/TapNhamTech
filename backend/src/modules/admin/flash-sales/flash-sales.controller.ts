import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import type { SetActiveDto } from "../admin.schema.js";
import type { AddFlashSaleItemDto, SaveFlashSaleDto, UpdateFlashSaleItemDto } from "./flash-sales.schema.js";
import { adminFlashSalesService as service } from "./flash-sales.service.js";

type IdParams = { id: string };
type ItemParams = { id: string; itemId: string };

export async function list(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await service.list());
}

export async function create(req: Request<{}, {}, SaveFlashSaleDto>, res: Response) {
  res.success(HttpStatus.CREATED, await service.create(req.body));
}

export async function update(req: Request<IdParams, {}, SaveFlashSaleDto>, res: Response) {
  res.success(HttpStatus.OK, await service.update(req.params.id, req.body));
}

export async function setActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  res.success(HttpStatus.OK, await service.setActive(req.params.id, req.body.isActive));
}

export async function addItem(req: Request<IdParams, {}, AddFlashSaleItemDto>, res: Response) {
  res.success(HttpStatus.CREATED, await service.addItem(req.params.id, req.body));
}

export async function updateItem(req: Request<ItemParams, {}, UpdateFlashSaleItemDto>, res: Response) {
  res.success(HttpStatus.OK, await service.updateItem(req.params.id, req.params.itemId, req.body));
}

export async function removeItem(req: Request<ItemParams>, res: Response) {
  res.success(HttpStatus.OK, await service.removeItem(req.params.id, req.params.itemId));
}
