"use client";

import { useSyncExternalStore } from "react";
import { MOBILE_BREAKPOINT } from "@/constants";

const query = `(max-width: ${MOBILE_BREAKPOINT - 1}px)`;

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(query);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

/**
 * Dùng useSyncExternalStore thay cho bản useState + useEffect mặc định của shadcn:
 * không setState trong effect (rule react-hooks/set-state-in-effect),
 * không render 2 lần, an toàn khi SSR (server luôn trả false).
 * Lưu ý: `shadcn add` có thể ghi đè file này, chạy lại lint để phát hiện.
 */
export function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
