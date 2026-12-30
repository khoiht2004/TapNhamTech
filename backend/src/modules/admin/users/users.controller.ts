import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import type { SetActiveDto } from "../admin.schema.js";
import { listUsersQuerySchema, type CreateUserDto, type UpdateUserDto } from "./users.schema.js";
import { adminUsersService } from "./users.service.js";

type IdParams = { id: string };

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminUsersService.list(parseQuery(listUsersQuerySchema, req.query)));
}

export async function roleCounts(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminUsersService.countByRole());
}

export async function create(req: Request<{}, {}, CreateUserDto>, res: Response) {
  await adminUsersService.create(getAuth(req).user, req.body);
  res.success(HttpStatus.CREATED, null);
}

export async function update(req: Request<IdParams, {}, UpdateUserDto>, res: Response) {
  await adminUsersService.update(getAuth(req).user, req.params.id, req.body);
  res.success(HttpStatus.OK, null);
}

export async function setActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  await adminUsersService.setActive(getAuth(req).user, req.params.id, req.body.isActive);
  res.success(HttpStatus.OK, null);
}
