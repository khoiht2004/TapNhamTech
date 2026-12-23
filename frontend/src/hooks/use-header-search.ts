import { skipToken } from "@reduxjs/toolkit/query";
import { useRouter } from "next/navigation";
import { useId, useState, type FocusEvent, type FormEvent, type KeyboardEvent } from "react";
import { routes } from "@/config/routes";
import { useGetProductsQuery } from "@/services/catalog.service";
import type { ProductCard } from "@/types";
import { useDebounce } from "./use-debounce";

const MIN_LENGTH = 2;
const LIMIT = 6;

/** Ô tìm kiếm có danh sách gợi ý. Chỉ gọi API khi đã ngừng gõ 300ms và từ khóa đủ 2 ký tự */
export function useHeaderSearch() {
  const router = useRouter();
  const listId = useId();
  const [keyword, setKeyword] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const term = useDebounce(keyword.trim());
  // RTK Query cache theo từ khóa: gõ lại từ cũ không gọi lại API, và giữ kết quả cũ trong lúc chờ kết quả mới
  const { data, isFetching, isError } = useGetProductsQuery(
    term.length >= MIN_LENGTH ? { q: term, limit: LIMIT } : skipToken,
  );
  const hasTerm = keyword.trim().length >= MIN_LENGTH;
  const items = hasTerm ? (data?.items ?? []) : [];
  const isPending = hasTerm && (isFetching || keyword.trim() !== term);

  const close = () => {
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const select = (product: ProductCard) => {
    close();
    setKeyword("");
    router.push(routes.product(product.slug));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      if (isOpen) close();
      else setKeyword("");
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    setIsOpen(true);
    if (items.length === 0) return;
    const step = event.key === "ArrowDown" ? 1 : -1;
    // Vòng qua -1 (về lại ô nhập) → 0 … n-1 → -1
    setActiveIndex((index) => {
      const next = index + step;
      if (next >= items.length) return -1;
      return next < -1 ? items.length - 1 : next;
    });
  };

  /** Enter: mở dòng đang chọn, chưa chọn thì mở kết quả đầu tiên */
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = items[activeIndex] ?? items[0];
    if (target) select(target);
  };

  /** Focus rời hẳn khỏi ô và danh sách (Tab, bấm ra ngoài) thì đóng */
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) close();
  };

  return {
    keyword,
    changeKeyword: (value: string) => {
      setKeyword(value);
      setIsOpen(true);
      setActiveIndex(-1);
    },
    open: () => setIsOpen(true),
    isOpen: isOpen && hasTerm,
    items,
    activeIndex,
    setActiveIndex,
    isPending,
    isError,
    term: keyword.trim(),
    listId,
    optionId: (index: number) => `${listId}-${index}`,
    select,
    onKeyDown,
    onSubmit,
    onBlur,
  };
}
