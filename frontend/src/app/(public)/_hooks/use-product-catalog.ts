import { useState } from "react";
import { HOME_PAGE_SIZE } from "@/constants";
import { useGetProductsQuery } from "@/services/catalog.service";
import type { ProductListParams } from "@/types";

export const ALL_TAB = "all";

/**
 * Lưới "Tất cả sản phẩm" có tab danh mục + nút "Xem thêm".
 * Mỗi trang là 1 query riêng (ProductPage), hook chỉ giữ tab đang chọn và số trang đã mở.
 */
export function useProductCatalog() {
  const [activeTab, setActiveTab] = useState(ALL_TAB);
  const [pageCount, setPageCount] = useState(1);

  const params = toParams(activeTab, 1);
  // Trang 1 dùng chung cache với ProductPage page=1 → không gọi API 2 lần
  const { data, isFetching } = useGetProductsQuery(params);
  const totalPages = data?.pagination.totalPages ?? 1;

  const changeTab = (tab: string) => {
    setActiveTab(tab);
    setPageCount(1);
  };

  return {
    activeTab,
    changeTab,
    pages: Array.from({ length: pageCount }, (_, i) => i + 1),
    total: data?.pagination.total ?? 0,
    hasMore: pageCount < totalPages,
    loadMore: () => setPageCount((n) => n + 1),
    isFetching,
  };
}

export function toParams(tab: string, page: number): ProductListParams {
  return {
    category: tab === ALL_TAB ? undefined : tab,
    sort: "newest",
    page,
    limit: HOME_PAGE_SIZE,
  };
}

/** Một trang sản phẩm trong lưới "Xem thêm" */
export function useProductPage(tab: string, page: number) {
  const { data, isLoading } = useGetProductsQuery(toParams(tab, page));
  return { products: data?.items ?? [], isLoading };
}
