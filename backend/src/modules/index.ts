import { Router } from "express";
import authRoutes from "./auth/auth.routes.js";
import catalogRoutes from "./catalog/catalog.routes.js";
// import chatbotRoutes from "./chatbot/chatbot.routes.js"; // CHATBOT (tạm tắt)

const router = Router();

router.use("/auth", authRoutes);
router.use("/", catalogRoutes);
// router.use("/chatbot", chatbotRoutes); // CHATBOT (tạm tắt)

export default router;
