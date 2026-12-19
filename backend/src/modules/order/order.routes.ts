import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./order.controller.js";
import { cancelOrderSchema, createOrderSchema, previewOrderSchema } from "./order.schema.js";

const router = Router();

router.get("/stores", controller.getStores);

router.use(authRequired);
router.get("/coupons", controller.getCoupons);
router.post("/preview", validate(previewOrderSchema), controller.preview);
router.post("/", validate(createOrderSchema), controller.create);
router.get("/", controller.list);
router.get("/:id", controller.detail);
router.post("/:id/cancel", validate(cancelOrderSchema), controller.cancel);
router.post("/:id/reorder", controller.reorder);

export default router;
