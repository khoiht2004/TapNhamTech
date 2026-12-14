import type { Request, Response } from "express";
import { HttpStatus, Messages } from "@src/constants/index.js";

export function notFoundHandler(_req: Request, res: Response) {
  res.error(HttpStatus.NOT_FOUND, Messages.NOT_FOUND);
}
