/** Một khung giờ polling: [fromHour, toHour) theo giờ VN, gọi mỗi intervalMs */
export type PollSlot = { fromHour: number; toHour: number; intervalMs: number };

/** Lịch polling: số ms cố định, hoặc danh sách khung giờ (ngoài các khung = không tự gọi) */
export type PollSchedule = number | readonly PollSlot[];

export type PollPlan = {
  /** Chu kỳ hiện tại (ms); 0 = không tự gọi */
  intervalMs: number;
  /** Số ms tới mốc đổi khung kế tiếp; null = không bao giờ đổi */
  msToNext: number | null;
};

const vnTime = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { hour: get("hour"), minute: get("minute"), second: get("second") };
};

/** Chu kỳ đang áp dụng tại thời điểm `now` và khi nào cần tính lại */
export function getPollPlan(schedule: PollSchedule, now = new Date()): PollPlan {
  if (typeof schedule === "number") return { intervalMs: schedule, msToNext: null };
  if (schedule.length === 0) return { intervalMs: 0, msToNext: null };

  const { hour, minute, second } = vnTime(now);
  const slot = schedule.find((s) => hour >= s.fromHour && hour < s.toHour);
  const boundaries = [...new Set(schedule.flatMap((s) => [s.fromHour, s.toHour]))].sort((a, b) => a - b);
  const nextHour = boundaries.find((h) => h > hour) ?? boundaries[0]! + 24;
  // +1s để chắc chắn đã sang khung mới khi tính lại
  const msToNext = ((nextHour - hour) * 3600 - minute * 60 - second) * 1000 + 1000;
  return { intervalMs: slot?.intervalMs ?? 0, msToNext };
}
