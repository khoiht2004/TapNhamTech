type DateInput = string | number | Date;

const pad = (n: number) => String(n).padStart(2, "0");

/** 09:05 */
export function formatTime(date: DateInput) {
  const d = new Date(date);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** 5/3/2026 */
export function formatDate(date?: DateInput | null) {
  if (!date) return "Không xác định";
  const d = new Date(date);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}

/** 05/03/2026 */
export function formatVN(date?: DateInput | null) {
  if (!date) return null;
  return new Date(date).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** "5 phút trước", "2 giờ trước", "3 ngày trước" */
export function formatRelativeTime(date: DateInput) {
  const mins = Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
  if (mins < 1) return "Vừa xong";
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  return `${Math.floor(hrs / 24)} ngày trước`;
}

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

/** "2026-12-19" → "T7 19/12" */
export function formatDayLabel(day: string) {
  const [year = 0, month = 1, date = 1] = day.split("-").map(Number);
  return `${WEEKDAYS[new Date(year, month - 1, date).getDay()]} ${pad(date)}/${pad(month)}`;
}

/** "28/12/2026, 22:16:05" (ngày giờ đầy đủ, dùng cho nhật ký/hàng đợi) */
export function formatDateTime(date: DateInput) {
  return new Date(date).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "medium" });
}

/** Giá trị trống trong bảng so sánh cũ → mới */
export const showValue = (v: unknown) => (v === null || v === undefined || v === "" ? "(trống)" : String(v));
