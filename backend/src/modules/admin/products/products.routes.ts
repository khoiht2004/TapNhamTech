import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import * as controller from "./products.controller.js";
import { saveProductSchema, setProductStatusSchema } from "./products.schema.js";

const router = Router();

router.get("/", controller.list);
router.get("/brands", controller.listBrands);
router.get("/spec-labels", controller.listSpecLabels);
router.get("/variants", controller.searchVariants);
router.get("/:id", controller.detail);
router.post("/", validate(saveProductSchema), controller.create);
router.put("/:id", validate(saveProductSchema), controller.update);
router.patch("/:id/status", validate(setProductStatusSchema), controller.setStatus);

export default router;
