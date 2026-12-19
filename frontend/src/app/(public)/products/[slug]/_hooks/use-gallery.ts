import { useState } from "react";

/** Ảnh đang xem trong gallery; chỉ số tự kẹp lại khi danh sách ảnh ngắn đi */
export function useGallery(count: number) {
  const [index, setIndex] = useState(0);
  const active = count === 0 ? 0 : Math.min(index, count - 1);

  return {
    active,
    select: setIndex,
    next: () => setIndex((active + 1) % count),
    prev: () => setIndex((active - 1 + count) % count),
  };
}
