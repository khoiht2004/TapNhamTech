// ─── CHATBOT (tạm tắt) ────────────────────────────────────────────────────────

// import type { Request, Response } from "express";
// import { HttpStatus } from "@src/constants/index.js";
// import { getAuth } from "@src/middlewares/auth/auth-required.js";
// import { chatbotService } from "./chatbot.service.js";
//
// export async function chat(
//   req: Request<{}, {}, { sessionId: string; input: string }>,
//   res: Response,
// ) {
//   const { sessionId, input } = req.body;
//   const result = await chatbotService.chat(getAuth(req).user, sessionId, input);
//   res.success(HttpStatus.OK, result);
// }

export {};
