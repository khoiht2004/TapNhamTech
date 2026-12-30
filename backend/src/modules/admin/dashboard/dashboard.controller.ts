import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { dashboardService } from "./dashboard.service.js";

export async function getOverview(req: Request, res: Response) {
  res.success(HttpStatus.OK, await dashboardService.getOverview(getAuth(req).user));
}
