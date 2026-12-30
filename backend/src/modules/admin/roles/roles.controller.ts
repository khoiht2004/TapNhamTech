import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import type { SaveRoleDto } from "./roles.schema.js";
import { adminRolesService } from "./roles.service.js";

export function permissions(_req: Request, res: Response) {
  res.success(HttpStatus.OK, adminRolesService.permissionGroups());
}

export async function list(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminRolesService.list());
}

export async function create(req: Request<{}, {}, SaveRoleDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminRolesService.create(getAuth(req).user, req.body));
}

export async function update(req: Request<{ id: string }, {}, SaveRoleDto>, res: Response) {
  await adminRolesService.update(getAuth(req).user, req.params.id, req.body);
  res.success(HttpStatus.OK, null);
}
