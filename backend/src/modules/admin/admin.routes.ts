import { Router } from "express";
import { authRequired, roleRequired } from "@src/middlewares/index.js";
import brandRoutes from "./brands/brands.routes.js";
import categoryRoutes from "./categories/categories.routes.js";
import couponRoutes from "./coupons/coupons.routes.js";
import dashboardRoutes from "./dashboard/dashboard.routes.js";
import auditLogRoutes from "./audit-logs/audit-logs.routes.js";
import bankRoutes from "./bank/bank.routes.js";
import refundRoutes from "./refunds/refunds.routes.js";
import flashSaleRoutes from "./flash-sales/flash-sales.routes.js";
import notificationRoutes from "./notifications/notifications.routes.js";
import orderRoutes from "./orders/orders.routes.js";
import productRoutes from "./products/products.routes.js";
import queueRoutes from "./queues/queues.routes.js";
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
router.use("/notifications", notificationRoutes);

// Hệ thống: chỉ ADMIN
router.use(roleRequired("ADMIN"));
router.use("/users", userRoutes);
router.use("/store", storeRoutes);
router.use("/queues", queueRoutes);
router.use("/audit-logs", auditLogRoutes);
router.use("/bank", bankRoutes);
router.use("/refunds", refundRoutes);

export default router;
