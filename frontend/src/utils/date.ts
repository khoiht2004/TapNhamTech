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
