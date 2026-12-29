import type { PollSlot } from "@/utils/poll-schedule";

/**
 * Chu kỳ chuông admin hỏi server theo khung giờ VN. Ngoài các khung này không tự gọi
 * (vẫn gọi 1 lần khi mở trang hoặc bấm chuông).
 */
export const NOTIFICATION_POLL_SCHEDULE: readonly PollSlot[] = [
  { fromHour: 7, toHour: 12, intervalMs: 30_000 },
  { fromHour: 12, toHour: 17, intervalMs: 60_000 },
  { fromHour: 17, toHour: 23, intervalMs: 120_000 },
];
