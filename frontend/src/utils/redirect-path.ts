import { routes } from "@/config/routes";
import type { AccountType } from "@/types";

/**
 * Trang cần tới sau khi login: ?redirect=... nếu có (chỉ nhận đường dẫn nội bộ),
 * không có thì nhân viên vào trang quản trị, khách về trang chủ. Gọi ở client.
 */
export function getRedirectPath(role: AccountType) {
  const fallback = role === "USER" ? routes.home : routes.admin;
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (!redirect) return fallback;

  const url = URL.canParse(redirect, window.location.origin)
    ? new URL(redirect, window.location.origin)
    : null;
  return url?.origin === window.location.origin
    ? `${url.pathname}${url.search}${url.hash}`
    : fallback;
}
