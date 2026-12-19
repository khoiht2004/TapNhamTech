import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import type { AddCartItemDto, UpdateCartItemDto } from "./cart.schema.js";
import { cartService } from "./cart.service.js";

type IdParams = { id: string };

export async function getCart(req: Request, res: Response) {
  res.success(HttpStatus.OK, await cartService.getCart(getAuth(req).user.id));
}

export async function addItem(req: Request<{}, {}, AddCartItemDto>, res: Response) {
  res.success(HttpStatus.OK, await cartService.addItem(getAuth(req as Request).user.id, req.body));
}

export async function updateItem(req: Request<IdParams, {}, UpdateCartItemDto>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  res.success(HttpStatus.OK, await cartService.updateItem(user.id, req.params.id, req.body.quantity));
}

export async function removeItem(req: Request<IdParams>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  res.success(HttpStatus.OK, await cartService.removeItem(user.id, req.params.id));
}
