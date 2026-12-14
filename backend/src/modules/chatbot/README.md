# Chatbot (tạm tắt)

Toàn bộ code trong folder này đang được comment. Code được port từ project mẫu cũ (SRA tuyển dụng),
nên khi bật lại cần sửa cho khớp nghiệp vụ hiện tại.

## Các bước bật lại

1. **Prisma**: thêm model `ChatSession`, `ChatMessage` (role `USER` | `ASSISTANT`) vào `prisma/schema.prisma`,
   chạy `npm run prisma:migrate`.
2. **Env**: điền `AI_GATEWAY_API_KEY` trong `.env` (đã khai báo optional trong `src/config/env.ts`).
3. **Uncomment** theo thứ tự:
   - `src/lib/openai.ts`
   - `src/services/ai.service.ts`
   - `src/modules/chatbot/chatbot.helper.ts` (sửa phần lấy dữ liệu ngữ cảnh)
   - `src/modules/chatbot/chatbot.service.ts` (viết lại system prompt)
   - `src/modules/chatbot/chatbot.controller.ts`, `chatbot.routes.ts`
4. Đăng ký route trong `src/modules/index.ts`.
5. Chạy `npm run typecheck`.
