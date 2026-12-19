import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { addressService } from "./address.service.js";
import type { SaveAddressDto } from "./address.types.js";

type IdParams = { id: string };

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await addressService.list(getAuth(req).user.id));
}

export async function create(req: Request<{}, {}, SaveAddressDto>, res: Response) {
  res.success(HttpStatus.CREATED, await addressService.create(getAuth(req as Request).user.id, req.body));
}

export async function update(req: Request<IdParams, {}, SaveAddressDto>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  res.success(HttpStatus.OK, await addressService.update(user.id, req.params.id, req.body));
}

export async function setDefault(req: Request<IdParams>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  res.success(HttpStatus.OK, await addressService.setDefault(user.id, req.params.id));
}

export async function remove(req: Request<IdParams>, res: Response) {
  const { user } = getAuth(req as unknown as Request);
  await addressService.remove(user.id, req.params.id);
  res.success(HttpStatus.OK, null);
}
