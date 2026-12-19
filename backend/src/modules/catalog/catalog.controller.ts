import type { Request, Response } from "express";
import type { z } from "zod";
import { HttpStatus } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { listProductsQuerySchema, listReviewsQuerySchema, similarProductsQuerySchema } from "./catalog.schema.js";
import { catalogService } from "./catalog.service.js";

/** Express 5: req.query là read-only nên parse ngay tại controller để lấy giá trị đã ép kiểu */
function parseQuery<T extends z.ZodType>(schema: T, query: unknown): z.infer<T> {
  const result = schema.safeParse(query);
  if (!result.success) {
    throw AppError.badRequest(result.error.issues[0]?.message ?? "Tham số không hợp lệ");
  }
  return result.data;
}

export async function getCategories(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getCategoryTree());
}

export async function getCategoryDetail(req: Request<{ slug: string }>, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getCategoryDetail(req.params.slug));
}

export async function getBrands(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getBrands());
}

export async function getHome(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getHomeData());
}

export async function listProducts(req: Request, res: Response) {
  res.success(HttpStatus.OK, await catalogService.listProducts(parseQuery(listProductsQuerySchema, req.query)));
}

export async function getProductDetail(req: Request<{ slug: string }>, res: Response) {
  res.success(HttpStatus.OK, await catalogService.getProductDetail(req.params.slug));
}

export async function getSimilarProducts(req: Request<{ slug: string }>, res: Response) {
  const query = parseQuery(similarProductsQuerySchema, req.query);
  res.success(HttpStatus.OK, await catalogService.getSimilarProducts(req.params.slug, query));
}

export async function listReviews(req: Request<{ slug: string }>, res: Response) {
  const query = parseQuery(listReviewsQuerySchema, req.query);
  res.success(HttpStatus.OK, await catalogService.listReviews(req.params.slug, query));
}
