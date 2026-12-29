import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { prisma } from "@src/lib/prisma.js";
import type { SaveStoreDto, UpdateStoreInfoDto } from "@src/modules/store/store.schema.js";
import { audit } from "@src/modules/audit/audit.js";
import { storeService } from "@src/modules/store/store.service.js";
import type { SetActiveDto } from "../admin.schema.js";

type IdParams = { id: string };

export async function updateInfo(req: Request<{}, {}, UpdateStoreInfoDto>, res: Response) {
  const info = await storeService.updateInfo(req.body);
  await audit(prisma, { action: "store.info_updated", entityType: "store", summary: "Sửa thông tin cửa hàng" });
  res.success(HttpStatus.OK, info);
}

export async function listBranches(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await storeService.listAll());
}

export async function createBranch(req: Request<{}, {}, SaveStoreDto>, res: Response) {
  const branch = await storeService.create(req.body);
  await audit(prisma, { action: "store.created", entityType: "store", summary: `Thêm chi nhánh ${req.body.name}` });
  res.success(HttpStatus.CREATED, branch);
}

export async function updateBranch(req: Request<IdParams, {}, SaveStoreDto>, res: Response) {
  const branch = await storeService.update(req.params.id, req.body);
  await audit(prisma, { action: "store.updated", entityType: "store", entityId: req.params.id, summary: `Sửa chi nhánh ${req.body.name}` });
  res.success(HttpStatus.OK, branch);
}

export async function setBranchActive(req: Request<IdParams, {}, SetActiveDto>, res: Response) {
  const branch = await storeService.setActive(req.params.id, req.body.isActive);
  await audit(prisma, {
    action: req.body.isActive ? "store.shown" : "store.hidden",
    entityType: "store",
    entityId: req.params.id,
    summary: `${req.body.isActive ? "Mở lại" : "Ẩn"} chi nhánh`,
  });
  res.success(HttpStatus.OK, branch);
}
