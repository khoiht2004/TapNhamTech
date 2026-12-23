import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./brands.controller.js";
import { saveBrandSchema } from "./brands.schema.js";

const router = Router();

router.get("/", controller.list);
router.post("/", validate(saveBrandSchema), controller.create);
router.put("/:id", validate(saveBrandSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
