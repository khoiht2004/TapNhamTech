import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./flash-sales.controller.js";
import { addFlashSaleItemSchema, saveFlashSaleSchema, updateFlashSaleItemSchema } from "./flash-sales.schema.js";

const router = Router();

router.get("/", controller.list);
router.post("/", validate(saveFlashSaleSchema), controller.create);
router.put("/:id", validate(saveFlashSaleSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);
router.post("/:id/items", validate(addFlashSaleItemSchema), controller.addItem);
router.put("/:id/items/:itemId", validate(updateFlashSaleItemSchema), controller.updateItem);
router.delete("/:id/items/:itemId", controller.removeItem);

export default router;
