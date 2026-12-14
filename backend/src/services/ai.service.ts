// ─── CHATBOT (tạm tắt) ────────────────────────────────────────────────────────
// Uncomment khi bật lại chatbot. Xem src/modules/chatbot/README.md

// import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
// import { openai } from "@src/lib/openai.js";
//
// const DEFAULT_MODEL = "openai/gpt-4o-mini";
//
// class AIService {
//   async completions(systemPrompt: string, messages: ChatCompletionMessageParam[] = []) {
//     const response = await openai.chat.completions.create({
//       model: DEFAULT_MODEL,
//       messages: [{ role: "system", content: systemPrompt }, ...messages],
//     });
//     return response.choices[0]?.message.content ?? "";
//   }
// }
//
// export const aiService = new AIService();

export {};
