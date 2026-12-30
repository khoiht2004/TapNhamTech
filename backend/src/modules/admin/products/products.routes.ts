import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import * as controller from "./products.controller.js";
import { adjustStockSchema, saveProductSchema, setProductStatusSchema } from "./products.schema.js";

const router = Router();

const view = can("product.view");
// Ô chọn biến thể dùng chung cho flash sale, mã giảm giá
router.get("/variants", can("product.view", "flash_sale.manage", "coupon.manage"), controller.searchVariants);
router.get("/", view, controller.list);
router.get("/spec-labels", view, controller.listSpecLabels);
router.get("/quick-lookup", view, controller.quickLookup);
router.get("/:id", view, controller.detail);
router.get("/:id/stock-movements", view, controller.listStockMovements);
// Có đổi tồn kho thì service kiểm tra thêm stock.adjust / chi nhánh
router.post("/", can("product.edit"), validate(saveProductSchema), controller.create);
router.put("/:id", can("product.edit"), validate(saveProductSchema), controller.update);
// Chỉ sửa tồn kho: cho vai trò kho không có product.edit
router.patch("/:id/stock", can("stock.adjust"), validate(adjustStockSchema), controller.adjustStock);
router.patch("/:id/status", can("product.edit"), validate(setProductStatusSchema), controller.setStatus);

export default router;
