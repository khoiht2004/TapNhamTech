import { Router } from "express";
import addressRoutes from "./address/address.routes.js";
import adminRoutes from "./admin/admin.routes.js";
import authRoutes from "./auth/auth.routes.js";
import cartRoutes from "./cart/cart.routes.js";
import catalogRoutes from "./catalog/catalog.routes.js";
import couponRoutes from "./coupon/coupon.routes.js";
import locationRoutes from "./location/location.routes.js";
import orderRoutes from "./order/order.routes.js";
import storeRoutes from "./store/store.routes.js";
import userRoutes from "./user/user.routes.js";
// import chatbotRoutes from "./chatbot/chatbot.routes.js"; // CHATBOT (tạm tắt)

const router = Router();

router.use("/admin", adminRoutes);
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/addresses", addressRoutes);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/coupons", couponRoutes);
router.use("/store", storeRoutes);
router.use("/locations", locationRoutes);
router.use("/", catalogRoutes);
// router.use("/chatbot", chatbotRoutes); // CHATBOT (tạm tắt)

export default router;
