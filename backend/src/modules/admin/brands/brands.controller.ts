import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import type { SetActiveDto } from "../admin.schema.js";
import type { SaveBrandDto } from "./brands.schema.js";
import { adminBrandsService } from "./brands.service.js";

type IdParams = { id: string };

export async function list(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminBrandsService.list());
}

export async function create(req: Request<{}, {}, SaveBrandDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminBrandsService.create(req.body));
}

export async function update(req: Request<IdParams, {}, SaveBrandDto>, res: Response) {
  res.success(HttpStatus.OK, await adminBrandsService.update(req.params.id, req.body));
}

export async function setActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  res.success(HttpStatus.OK, await adminBrandsService.setActive(req.params.id, req.body.isActive));
}
