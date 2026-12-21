import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import * as controller from "./orders.controller.js";
import { updateOrderStatusSchema } from "./orders.schema.js";

const router = Router();

router.get("/", controller.list);
router.get("/stats", controller.stats);
router.get("/:id", controller.detail);
router.patch("/:id/status", validate(updateOrderStatusSchema), controller.updateStatus);

export default router;
