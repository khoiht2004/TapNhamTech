import { Router } from "express";
import * as controller from "./catalog.controller.js";

// PUBLIC: không cần đăng nhập
const router = Router();

router.get("/categories", controller.getCategories);
router.get("/categories/:slug", controller.getCategoryDetail);
router.get("/brands", controller.getBrands);
router.get("/home", controller.getHome);
router.get("/promo", controller.getPromo);

router.get("/products", controller.listProducts);
router.get("/products/:slug", controller.getProductDetail);
router.get("/products/:slug/similar", controller.getSimilarProducts);
router.get("/products/:slug/reviews", controller.listReviews);

export default router;
