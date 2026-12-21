import { useState } from "react";
import { useDebounce } from "./use-debounce";

/** State chung của trang danh sách: ô tìm kiếm, bộ lọc, trang. Đổi điều kiện thì quay về trang 1 */
export function useListFilter<T>(initialFilter: T) {
  const [keyword, setKeyword] = useState("");
  const [filter, setFilter] = useState(initialFilter);
  const [page, setPage] = useState(1);
  const search = useDebounce(keyword.trim(), 400);

  return {
    keyword,
    changeKeyword: (next: string) => {
      setKeyword(next);
      setPage(1);
    },
    /** undefined khi trống: axios bỏ luôn param này */
    search: search || undefined,
    filter,
    changeFilter: (next: T) => {
      setFilter(next);
      setPage(1);
    },
    page,
    changePage: setPage,
  };
}
