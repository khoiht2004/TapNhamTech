import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import type { SaveStoreDto, UpdateStoreInfoDto } from "@src/modules/store/store.schema.js";
import { storeService } from "@src/modules/store/store.service.js";
import type { SetActiveDto } from "../admin.schema.js";

type IdParams = { id: string };

export async function updateInfo(req: Request<{}, {}, UpdateStoreInfoDto>, res: Response) {
  res.success(HttpStatus.OK, await storeService.updateInfo(req.body));
}

export async function listBranches(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await storeService.listAll());
}

export async function createBranch(req: Request<{}, {}, SaveStoreDto>, res: Response) {
  res.success(HttpStatus.CREATED, await storeService.create(req.body));
}

export async function updateBranch(req: Request<IdParams, {}, SaveStoreDto>, res: Response) {
  res.success(HttpStatus.OK, await storeService.update(req.params.id, req.body));
}

export async function setBranchActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  res.success(HttpStatus.OK, await storeService.setActive(req.params.id, req.body.isActive));
}
