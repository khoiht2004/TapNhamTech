import { Router } from "express";
import * as controller from "./catalog.controller.js";

// PUBLIC: không cần đăng nhập
const router = Router();

router.get("/categories", controller.getCategories);
router.get("/brands", controller.getBrands);
router.get("/products", controller.listProducts);
router.get("/home", controller.getHome);

export default router;
