import { useCallback, useEffect, useState } from "react";

const AUTOPLAY_MS = 5000;

/** Điều khiển carousel: tự chuyển slide, tạm dừng khi hover/focus để người dùng kịp đọc */
export function useHeroCarousel(count: number) {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const goTo = useCallback((index: number) => setCurrent(((index % count) + count) % count), [count]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % count), [count]);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + count) % count), [count]);

  // Đổi slide (kể cả bấm tay) → reset bộ đếm, tránh vừa bấm xong đã nhảy tiếp
  useEffect(() => {
    if (isPaused || count < 2) return;
    const id = setTimeout(next, AUTOPLAY_MS);
    return () => clearTimeout(id);
  }, [current, isPaused, count, next]);

  const pauseProps = {
    onMouseEnter: () => setIsPaused(true),
    onMouseLeave: () => setIsPaused(false),
    onFocus: () => setIsPaused(true),
    onBlur: () => setIsPaused(false),
  };

  return { current, goTo, next, prev, pauseProps };
}
