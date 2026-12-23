import { Router } from "express";
import { authRequired, roleRequired } from "@src/middlewares/index.js";
import brandRoutes from "./brands/brands.routes.js";
import categoryRoutes from "./categories/categories.routes.js";
import couponRoutes from "./coupons/coupons.routes.js";
import dashboardRoutes from "./dashboard/dashboard.routes.js";
import flashSaleRoutes from "./flash-sales/flash-sales.routes.js";
import orderRoutes from "./orders/orders.routes.js";
import productRoutes from "./products/products.routes.js";
import storeRoutes from "./store/store.routes.js";
import uploadRoutes from "./uploads/uploads.routes.js";
import userRoutes from "./users/users.routes.js";

const router = Router();

// Vận hành: ADMIN và STAFF
router.use(authRequired, roleRequired("ADMIN", "STAFF"));
router.use("/dashboard", dashboardRoutes);
router.use("/orders", orderRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/brands", brandRoutes);
router.use("/flash-sales", flashSaleRoutes);
router.use("/coupons", couponRoutes);
router.use("/uploads", uploadRoutes);

// Hệ thống: chỉ ADMIN
router.use(roleRequired("ADMIN"));
router.use("/users", userRoutes);
router.use("/store", storeRoutes);

export default router;
