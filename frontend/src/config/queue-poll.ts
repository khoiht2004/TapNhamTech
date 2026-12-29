import type { PollSlot } from "@/utils/poll-schedule";

/** Trang /admin/queues tự làm mới theo khung giờ VN: ban ngày 10s, ban đêm 60s (worker vẫn chạy đêm) */
export const QUEUE_POLL_SCHEDULE: readonly PollSlot[] = [
  { fromHour: 0, toHour: 7, intervalMs: 60_000 },
  { fromHour: 7, toHour: 23, intervalMs: 10_000 },
  { fromHour: 23, toHour: 24, intervalMs: 60_000 },
];
