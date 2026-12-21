import { useGetCategoriesQuery, useGetHomeQuery } from "@/services/catalog.service";

/** Dữ liệu trang chủ: danh mục + Flash Sale + hàng mới + sản phẩm theo từng danh mục cha */
export function useHomeData() {
  const home = useGetHomeQuery();
  const categories = useGetCategoriesQuery();

  const sections = home.data?.sections ?? [];

  return {
    categories: categories.data ?? [],
    isCategoriesLoading: categories.isLoading,
    flashSale: home.data?.flashSale ?? null,
    newArrivals: home.data?.newArrivals ?? [],
    sections,
    isHomeLoading: home.isLoading,
    isError: home.isError,
    retry: home.refetch,
  };
}
