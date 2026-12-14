// ─── CHATBOT (tạm tắt) ────────────────────────────────────────────────────────
// Code cũ phụ thuộc profile.model + job.model (không còn tồn tại).
// Khi bật lại: thay bằng query Prisma phù hợp với nghiệp vụ hiện tại.

// export function parseSkills(raw: unknown): string[] {
//   if (Array.isArray(raw)) return raw.filter((s): s is string => typeof s === "string");
//   if (typeof raw !== "string") return [];
//   try {
//     const parsed: unknown = JSON.parse(raw);
//     return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === "string") : [];
//   } catch {
//     return [];
//   }
// }

export {};
