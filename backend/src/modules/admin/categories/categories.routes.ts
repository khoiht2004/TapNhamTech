import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./categories.controller.js";
import { saveCategorySchema } from "./categories.schema.js";

const router = Router();

router.get("/", controller.list);
router.post("/", validate(saveCategorySchema), controller.create);
router.put("/:id", validate(saveCategorySchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
