import DOMPurify from "dompurify";
import { useMemo } from "react";

/**
 * Mô tả sản phẩm là HTML do admin nhập → lọc trước khi render để chặn XSS
 * (script, onerror=, javascript: ...). Chỉ chạy ở trình duyệt: dữ liệu tải qua RTK Query phía client.
 */
export function useSanitizedHtml(html: string | null | undefined) {
  return useMemo(() => {
    if (!html || typeof window === "undefined") return "";
    return DOMPurify.sanitize(html, { USE_PROFILES: { html: true } });
  }, [html]);
}
