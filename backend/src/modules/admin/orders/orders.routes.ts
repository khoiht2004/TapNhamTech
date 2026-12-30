import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import * as controller from "./orders.controller.js";
import { updateOrderStatusSchema } from "./orders.schema.js";

const router = Router();

router.get("/", can("order.view"), controller.list);
router.get("/stats", can("order.view"), controller.stats);
router.get("/:id", can("order.view"), controller.detail);
router.patch("/:id/status", can("order.update_status"), validate(updateOrderStatusSchema), controller.updateStatus);

export default router;
