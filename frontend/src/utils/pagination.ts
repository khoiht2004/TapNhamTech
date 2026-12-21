export type PageItem = number | "gap-start" | "gap-end";

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

/** Trên 7 trang thì luôn trả đúng 7 ô (1 … 4 5 6 … 78), các nút không bị xô lệch khi chuyển trang */
export function getPageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) return range(1, totalPages);
  if (page <= 4) return [...range(1, 5), "gap-end", totalPages];
  if (page >= totalPages - 3) return [1, "gap-start", ...range(totalPages - 4, totalPages)];
  return [1, "gap-start", page - 1, page, page + 1, "gap-end", totalPages];
}
