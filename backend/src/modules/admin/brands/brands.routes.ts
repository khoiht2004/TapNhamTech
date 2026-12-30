import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./brands.controller.js";
import { saveBrandSchema } from "./brands.schema.js";

const router = Router();

// Form sản phẩm và bộ lọc cũng cần danh sách này
router.get("/", can("product.view", "category.manage"), controller.list);
router.use(can("category.manage"));
router.post("/", validate(saveBrandSchema), controller.create);
router.put("/:id", validate(saveBrandSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
