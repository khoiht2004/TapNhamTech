import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import type { SetActiveDto } from "../admin.schema.js";
import type { SaveCategoryDto } from "./categories.schema.js";
import { adminCategoriesService } from "./categories.service.js";

type IdParams = { id: string };

export async function list(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminCategoriesService.list());
}

export async function create(req: Request<{}, {}, SaveCategoryDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminCategoriesService.create(req.body));
}

export async function update(req: Request<IdParams, {}, SaveCategoryDto>, res: Response) {
  res.success(HttpStatus.OK, await adminCategoriesService.update(req.params.id, req.body));
}

export async function setActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  res.success(HttpStatus.OK, await adminCategoriesService.setActive(req.params.id, req.body.isActive));
}
