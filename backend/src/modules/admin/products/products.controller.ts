import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import {
  listAdminProductsQuerySchema,
  searchVariantsQuerySchema,
  specLabelsQuerySchema,
  type SaveProductDto,
  type SetProductStatusDto,
} from "./products.schema.js";
import { adminProductsService } from "./products.service.js";

type IdParams = { id: string };

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.list(parseQuery(listAdminProductsQuerySchema, req.query)));
}

export async function listBrands(_req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.listBrands());
}

export async function listSpecLabels(req: Request, res: Response) {
  const { category } = parseQuery(specLabelsQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.listSpecLabels(category));
}

export async function searchVariants(req: Request, res: Response) {
  const { search } = parseQuery(searchVariantsQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.searchVariants(search));
}

export async function detail(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.detail(req.params.id));
}

export async function create(req: Request<{}, {}, SaveProductDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminProductsService.create(req.body));
}

export async function update(req: Request<IdParams, {}, SaveProductDto>, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.update(req.params.id, req.body));
}

export async function setStatus(req: Request<IdParams, {}, SetProductStatusDto>, res: Response) {
  await adminProductsService.setStatus(req.params.id, req.body);
  res.success(HttpStatus.OK, null);
}
