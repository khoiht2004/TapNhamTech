import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAdminProductsQuery, useSetProductStatusMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminProduct, ProductStatus, StockFilter } from "@/types";

/** Lọc tồn kho nằm trên URL vì Dashboard mở thẳng vào danh sách này */
export type ProductFilter = ProductStatus | "all" | "lowStock" | "outOfStock";

const STOCK_ROUTES = { lowStock: routes.adminLowStock, outOfStock: routes.adminOutOfStock };
const toStockFilter = (value: string | null): StockFilter | undefined =>
  value === "low" || value === "out" ? value : undefined;

export function useAdminProducts() {
  const router = useRouter();
  const stock = toStockFilter(useSearchParams().get("stock"));
  const list = useListFilter<ProductStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [brand, setBrand] = useState("all");
  const [setStatus, { isLoading: isUpdating }] = useSetProductStatusMutation();

  const products = useGetAdminProductsQuery(
    {
      search: list.search,
      page: list.page,
      status: stock ? "ACTIVE" : list.filter,
      category: category === "all" ? undefined : category,
      brand: brand === "all" ? undefined : brand,
      stock,
    },
    { refetchOnMountOrArgChange: true },
  );

  const changeFilter = (next: ProductFilter) => {
    if (next === "lowStock" || next === "outOfStock") {
      list.changePage(1);
      router.replace(STOCK_ROUTES[next], { scroll: false });
      return;
    }
    list.changeFilter(next);
    if (stock) router.replace(routes.adminProducts, { scroll: false });
  };

  const toggleVisible = async ({ id, name, status }: AdminProduct) => {
    const isSelling = status === "ACTIVE";
    try {
      await setStatus({ id, status: isSelling ? "HIDDEN" : "ACTIVE" }).unwrap();
      toast.success(isSelling ? "Đã ẩn khỏi trang bán hàng" : "Đã mở bán", { description: name });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái sản phẩm"));
    }
  };

  return {
    list,
    data: products.data,
    isFetching: products.isFetching,
    isError: products.isError,
    retry: () => void products.refetch(),
    filter: (stock === "low" ? "lowStock" : stock === "out" ? "outOfStock" : list.filter) as ProductFilter,
    changeFilter,
    category,
    changeCategory: (next: string) => {
      setCategory(next);
      list.changePage(1);
    },
    brand,
    changeBrand: (next: string) => {
      setBrand(next);
      list.changePage(1);
    },
    toggleVisible,
    isUpdating,
  };
}
