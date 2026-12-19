import { useEffect } from "react";
import { refreshAccessToken } from "@/lib/http";
import { getTokenExpiry } from "@/utils/jwt";
import { tokenStorage } from "@/utils/token-storage";

/** Refresh trước khi access token hết hạn 1 phút */
const REFRESH_BEFORE_MS = 60_000;
/** Giãn cách tối thiểu giữa 2 lần gọi: tránh gọi dồn khi mất mạng hoặc đồng hồ máy bị lệch */
const MIN_INTERVAL_MS = 30_000;

/**
 * "Ghi nhớ đăng nhập" → tự lấy access token mới trước khi hết hạn.
 * Dừng khi token bị xóa: user đăng xuất (kể cả ở tab khác) hoặc server từ chối refresh token.
 */
export function useAutoRefreshToken() {
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let lastAttemptAt = 0;

    const schedule = () => {
      clearTimeout(timer);
      const token = tokenStorage.getAccessToken();
      if (!token || !tokenStorage.isRemembered()) return;

      const now = Date.now();
      const refreshAt = (getTokenExpiry(token) ?? now) - REFRESH_BEFORE_MS;
      const delay = Math.max(refreshAt, lastAttemptAt + MIN_INTERVAL_MS) - now;

      timer = setTimeout(() => {
        lastAttemptAt = Date.now();
        // Lỗi tạm thời → schedule() hẹn thử lại; bị từ chối → token đã xóa nên tự dừng
        refreshAccessToken(token).catch(() => {}).finally(schedule);
      }, Math.max(delay, 0));
    };

    schedule();
    const unsubscribe = tokenStorage.subscribe(schedule);
    // Máy ngủ/tab nền làm timer chạy trễ → tính lại khi user quay lại hoặc có mạng
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("online", schedule);

    return () => {
      clearTimeout(timer);
      unsubscribe();
      document.removeEventListener("visibilitychange", schedule);
      window.removeEventListener("online", schedule);
    };
  }, []);
}
