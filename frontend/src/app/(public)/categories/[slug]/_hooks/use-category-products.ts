import { useState } from "react";
import { useGetProductsQuery } from "@/services/catalog.service";
import type { ProductListParams } from "@/types";

export const CATEGORY_PAGE_SIZE = 20;

type BaseParams = Omit<ProductListParams, "page" | "limit">;

/**
 * Lưới sản phẩm "Xem thêm": mỗi trang là 1 query riêng (CategoryProductPage).
 * Số trang đã mở gắn với filterKey → đổi bộ lọc thì tự về trang 1, không cần useEffect.
 */
export function useCategoryProducts(params: BaseParams, filterKey: string) {
  const [opened, setOpened] = useState({ key: filterKey, count: 1 });
  const pageCount = opened.key === filterKey ? opened.count : 1;

  // Trang 1 dùng chung cache với CategoryProductPage page=1 → không gọi API 2 lần
  const { data, isFetching, isError, refetch } = useGetProductsQuery({ ...params, page: 1, limit: CATEGORY_PAGE_SIZE });

  return {
    pages: Array.from({ length: pageCount }, (_, i) => i + 1),
    total: data?.pagination.total,
    hasMore: pageCount < (data?.pagination.totalPages ?? 1),
    isFetching,
    isError,
    retry: refetch,
    loadMore: () => setOpened({ key: filterKey, count: pageCount + 1 }),
  };
}

export function useCategoryProductPage(params: BaseParams, page: number) {
  const { data, isLoading } = useGetProductsQuery({ ...params, page, limit: CATEGORY_PAGE_SIZE });
  return { products: data?.items ?? [], isLoading };
}
