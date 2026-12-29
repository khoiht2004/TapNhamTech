import "@src/config/env.js";
import { CronJob } from "cron";
import { cleanupExpiredTokens } from "@src/schedules/cleanup-expired-tokens.js";
import { cleanupNotifications } from "@src/schedules/cleanup-notifications.js";
import { cleanupQueue } from "@src/schedules/cleanup-queue.js";
import { expireBankTransfers } from "@src/schedules/expire-bank-transfers.js";

const TIMEZONE = "Asia/Ho_Chi_Minh";

/** Bọc task để lỗi 1 lần chạy không làm chết cả process */
const safe = (name: string, task: () => Promise<void>) => async () => {
  try {
    await task();
  } catch (error) {
    console.error(`[cron] ${name} failed`, error);
  }
};

// 1:00 sáng mỗi ngày
CronJob.from({
  cronTime: "0 1 * * *",
  onTick: safe("cleanupExpiredTokens", cleanupExpiredTokens),
  timeZone: TIMEZONE,
  start: true,
});

// 1:30 sáng mỗi ngày
CronJob.from({
  cronTime: "30 1 * * *",
  onTick: safe("cleanupQueue", cleanupQueue),
  timeZone: TIMEZONE,
  start: true,
});

// 2:00 sáng mỗi ngày
CronJob.from({
  cronTime: "0 2 * * *",
  onTick: safe("cleanupNotifications", cleanupNotifications),
  timeZone: TIMEZONE,
  start: true,
});

// Mỗi phút: hủy đơn chuyển khoản quá hạn chưa trả tiền
CronJob.from({
  cronTime: "* * * * *",
  onTick: safe("expireBankTransfers", expireBankTransfers),
  timeZone: TIMEZONE,
  start: true,
});

console.log("[cron] scheduler started");
