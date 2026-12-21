import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { dashboardService } from "./dashboard.service.js";

export async function getOverview(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await dashboardService.getOverview());
}
