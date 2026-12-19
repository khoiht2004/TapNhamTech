import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./user.controller.js";
import { updateProfileSchema } from "./user.schema.js";

const router = Router();

router.patch("/me", authRequired, validate(updateProfileSchema), controller.updateProfile);

export default router;
