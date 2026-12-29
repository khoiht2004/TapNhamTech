"use client";

import { useEffect, useState } from "react";
import { getPollPlan, type PollSchedule } from "@/utils/poll-schedule";

/**
 * Trả về pollingInterval (ms) cho RTK Query, tự đổi khi sang khung giờ mới.
 *
 * @example
 * usePollInterval(10_000)                  // cố định 10s
 * usePollInterval(NOTIFICATION_POLL_SCHEDULE) // theo khung giờ
 *
 * Lịch dạng mảng nên khai báo ngoài component (hằng trong config) để không bị tính lại mỗi lần render.
 */
export function usePollInterval(schedule: PollSchedule): number {
  const [intervalMs, setIntervalMs] = useState(() => getPollPlan(schedule).intervalMs);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const plan = getPollPlan(schedule);
      setIntervalMs(plan.intervalMs);
      if (plan.msToNext !== null) timer = setTimeout(tick, plan.msToNext);
    };
    tick();
    return () => clearTimeout(timer);
  }, [schedule]);

  return intervalMs;
}
