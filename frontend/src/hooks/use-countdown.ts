import { useSyncExternalStore } from "react";

const subscribe = (onTick: () => void) => {
  const id = setInterval(onTick, 1000);
  return () => clearInterval(id);
};

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Đếm ngược tới `getTarget()`.
 * Server snapshot = null → HTML server không phụ thuộc giờ hiện tại (tránh lệch hydrate).
 */
export function useCountdown(getTarget: (now: number) => number) {
  const remaining = useSyncExternalStore(
    subscribe,
    () => Math.floor(Math.max(0, getTarget(Date.now()) - Date.now()) / 1000),
    () => null,
  );

  if (remaining === null) return { label: "--:--:--", isEnded: false };
  const days = Math.floor(remaining / 86_400);
  const h = Math.floor((remaining % 86_400) / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const s = remaining % 60;
  return { label: `${days > 0 ? `${days} ngày ` : ""}${pad(h)} : ${pad(m)} : ${pad(s)}`, isEnded: remaining === 0 };
}
