import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { locationService } from "./location.service.js";

export async function getProvinces(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await locationService.getProvinces());
}

export async function getWards(req: Request<{ code: string }>, res: Response) {
  res.success(HttpStatus.OK, await locationService.getWards(req.params.code));
}
