import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { listProductsQuerySchema } from "./catalog.schema.js";
import { catalogService } from "./catalog.service.js";

export async function getCategories(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getCategoryTree());
}

export async function getBrands(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getBrands());
}

export async function getHome(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getHomeData());
}

export async function listProducts(req: Request, res: Response) {
  // Express 5: req.query là read-only nên parse ngay tại controller để lấy giá trị đã ép kiểu
  const result = listProductsQuerySchema.safeParse(req.query);
  if (!result.success) {
    throw AppError.badRequest(result.error.issues[0]?.message ?? "Tham số không hợp lệ");
  }
  res.success(HttpStatus.OK, await catalogService.listProducts(result.data));
}
