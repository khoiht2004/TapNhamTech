const VN_OFFSET_MS = 7 * 3_600_000;
const DAY_MS = 86_400_000;

/** 00:00 giờ VN của 1 ngày "yyyy-MM-dd" */
export const vnDayStart = (date: string) => new Date(`${date}T00:00:00+07:00`);

/** 23:59:59.999 giờ VN của 1 ngày "yyyy-MM-dd" */
export const vnDayEnd = (date: string) => new Date(vnDayStart(date).getTime() + DAY_MS - 1);

/** Ngày giờ VN hiện tại dạng "yyyy-MM-dd" (lùi daysAgo ngày) */
export const vnToday = (daysAgo = 0) =>
  new Date(Date.now() + VN_OFFSET_MS - daysAgo * DAY_MS).toISOString().slice(0, 10);

/** Đầu tháng hiện tại theo giờ VN, lùi monthsAgo tháng */
export function vnMonthStart(monthsAgo = 0) {
  const [year, month] = vnToday().split("-").map(Number) as [number, number, number];
  return new Date(Date.UTC(year, month - 1 - monthsAgo, 1) - VN_OFFSET_MS);
}

export const vnYearStart = () => vnDayStart(`${vnToday().slice(0, 4)}-01-01`);
