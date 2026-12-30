import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./users.controller.js";
import { createUserSchema, updateUserSchema } from "./users.schema.js";

const router = Router();

router.get("/", can("user.view", "user.manage"), controller.list);
router.get("/role-counts", can("user.view", "user.manage"), controller.roleCounts);
router.use(can("user.manage"));
router.post("/", validate(createUserSchema), controller.create);
router.put("/:id", validate(updateUserSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
