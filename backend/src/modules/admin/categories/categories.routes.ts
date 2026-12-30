import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./categories.controller.js";
import { saveCategorySchema } from "./categories.schema.js";

const router = Router();

// Form sản phẩm và bộ lọc cũng cần danh sách này
router.get("/", can("product.view", "category.manage"), controller.list);
router.use(can("category.manage"));
router.post("/", validate(saveCategorySchema), controller.create);
router.put("/:id", validate(saveCategorySchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
