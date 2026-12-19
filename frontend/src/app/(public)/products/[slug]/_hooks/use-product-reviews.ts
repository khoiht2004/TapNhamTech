import { useState } from "react";
import { useGetProductReviewsQuery } from "@/services/catalog.service";

export const REVIEWS_PER_PAGE = 5;

/** Danh sách trang đánh giá đã mở; mỗi trang render bằng 1 <ReviewPage> có query riêng */
export function useProductReviews(slug: string) {
  const [pageCount, setPageCount] = useState(1);
  // Trang cuối đang hiển thị quyết định còn "Xem thêm" không (RTK Query dùng chung cache với ReviewPage)
  const { data, isFetching } = useGetProductReviewsQuery({ slug, page: pageCount, limit: REVIEWS_PER_PAGE });

  return {
    pages: Array.from({ length: pageCount }, (_, i) => i + 1),
    hasMore: data ? pageCount < data.pagination.totalPages : false,
    isFetching,
    loadMore: () => setPageCount((n) => n + 1),
  };
}

export function useReviewPage(slug: string, page: number) {
  return useGetProductReviewsQuery({ slug, page, limit: REVIEWS_PER_PAGE });
}
