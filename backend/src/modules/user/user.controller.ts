import type { Request, Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import type { UpdateProfileDto } from "./user.schema.js";
import { userService } from "./user.service.js";

export async function updateProfile(req: Request<{}, {}, UpdateProfileDto>, res: Response) {
  res.success(HttpStatus.OK, await userService.updateProfile(getAuth(req as Request).user, req.body));
}
