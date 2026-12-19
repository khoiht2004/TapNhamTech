import { routes } from "@/config/routes";

/** Trang cần quay lại sau khi login (?redirect=...). Chỉ nhận đường dẫn nội bộ, gọi ở client. */
export function getRedirectPath() {
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (!redirect) return routes.home;

  const url = URL.canParse(redirect, window.location.origin)
    ? new URL(redirect, window.location.origin)
    : null;
  return url?.origin === window.location.origin
    ? `${url.pathname}${url.search}${url.hash}`
    : routes.home;
}
