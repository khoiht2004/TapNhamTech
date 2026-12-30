import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import {
  listAdminProductsQuerySchema,
  listStockMovementsQuerySchema,
  quickLookupQuerySchema,
  searchVariantsQuerySchema,
  specLabelsQuerySchema,
  type AdjustStockDto,
  type SaveProductDto,
  type SetProductStatusDto,
} from "./products.schema.js";
import { adminProductsService } from "./products.service.js";

type IdParams = { id: string };

const actorIdOf = (req: unknown) => getAuth(req as Request).user.id;
const actorOf = (req: unknown) => getAuth(req as Request).user;

export async function list(req: Request, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.list(parseQuery(listAdminProductsQuerySchema, req.query)));
}

export async function listSpecLabels(req: Request, res: Response) {
  const { category } = parseQuery(specLabelsQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.listSpecLabels(category));
}

export async function searchVariants(req: Request, res: Response) {
  const { search } = parseQuery(searchVariantsQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.searchVariants(search));
}

export async function quickLookup(req: Request, res: Response) {
  const { q } = parseQuery(quickLookupQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.quickLookup(q));
}

export async function detail(req: Request<IdParams>, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.detail(req.params.id));
}

export async function create(req: Request<{}, {}, SaveProductDto>, res: Response) {
  res.success(HttpStatus.CREATED, await adminProductsService.create(actorOf(req), req.body));
}

export async function update(req: Request<IdParams, {}, SaveProductDto>, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.update(actorOf(req), req.params.id, req.body));
}

export async function adjustStock(req: Request<IdParams, {}, AdjustStockDto>, res: Response) {
  res.success(HttpStatus.OK, await adminProductsService.adjustStock(actorOf(req), req.params.id, req.body));
}

export async function listStockMovements(req: Request<IdParams>, res: Response) {
  const query = parseQuery(listStockMovementsQuerySchema, req.query);
  res.success(HttpStatus.OK, await adminProductsService.listStockMovements(req.params.id, query));
}

export async function setStatus(req: Request<IdParams, {}, SetProductStatusDto>, res: Response) {
  await adminProductsService.setStatus(req.params.id, req.body);
  res.success(HttpStatus.OK, null);
}
