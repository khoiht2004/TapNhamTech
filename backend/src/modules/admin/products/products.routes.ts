import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import * as controller from "./products.controller.js";
import { saveProductSchema, setProductStatusSchema } from "./products.schema.js";

const router = Router();

router.get("/", controller.list);
router.get("/spec-labels", controller.listSpecLabels);
router.get("/variants", controller.searchVariants);
router.get("/quick-lookup", controller.quickLookup);
router.get("/:id", controller.detail);
router.get("/:id/stock-movements", controller.listStockMovements);
router.post("/", validate(saveProductSchema), controller.create);
router.put("/:id", validate(saveProductSchema), controller.update);
router.patch("/:id/status", validate(setProductStatusSchema), controller.setStatus);

export default router;
