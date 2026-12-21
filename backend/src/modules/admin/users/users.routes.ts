import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./users.controller.js";
import { createUserSchema, updateUserSchema } from "./users.schema.js";

const router = Router();

router.get("/", controller.list);
router.get("/role-counts", controller.roleCounts);
router.post("/", validate(createUserSchema), controller.create);
router.put("/:id", validate(updateUserSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
