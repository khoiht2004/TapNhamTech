import type { NextFunction, Request, Response } from "express";
import type { ApiError, ApiSuccess } from "@src/types/api-response.js";

export function responseFormat(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  res.success = <T>(status: number, data: T) => {
    res
      .status(status)
      .json({ status: "Success", data } satisfies ApiSuccess<T>);
  };

  res.error = (status: number, message: string) => {
    res.status(status).json({ status: "Error", message } satisfies ApiError);
  };

  next();
}
