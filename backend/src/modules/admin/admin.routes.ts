import { Router } from "express";
import { authRequired, can, roleRequired } from "@src/middlewares/index.js";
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
import roleRoutes from "./roles/roles.routes.js";

const router = Router();

// Chỉ tài khoản nhân sự vào được; từng nhóm route kiểm tra quyền riêng (RBAC)
router.use(authRequired, roleRequired("ADMIN", "STAFF"));
router.use("/uploads", uploadRoutes);
router.use("/notifications", notificationRoutes);
router.use("/dashboard", can("dashboard.view"), dashboardRoutes);
router.use("/orders", orderRoutes);
router.use("/products", productRoutes);
router.use("/categories", categoryRoutes);
router.use("/brands", brandRoutes);
router.use("/flash-sales", can("flash_sale.manage"), flashSaleRoutes);
router.use("/coupons", can("coupon.manage"), couponRoutes);
router.use("/users", userRoutes);
router.use("/roles", roleRoutes);
router.use("/store", storeRoutes);
router.use("/queues", can("queue.manage"), queueRoutes);
router.use("/audit-logs", can("audit.view"), auditLogRoutes);
router.use("/bank", can("payment.manage"), bankRoutes);
router.use("/refunds", can("payment.manage"), refundRoutes);

export default router;
