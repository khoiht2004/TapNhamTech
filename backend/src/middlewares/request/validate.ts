import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { HttpStatus } from "@src/constants/index.js";

type Source = "body" | "query" | "params";

export function validate(schema: ZodType, source: Source = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const message = result.error.issues[0]?.message ?? "Dữ liệu không hợp lệ";
      return res.error(HttpStatus.UNPROCESSABLE_ENTITY, message);
    }

    // Express 5: req.query là getter read-only → không gán lại được
    if (source === "body") req.body = result.data;
    next();
  };
}
