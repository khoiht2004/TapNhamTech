import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAdminProductsQuery, useSetProductStatusMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminProduct, ProductStatus } from "@/types";

/** "Sắp hết hàng" nằm trên URL vì Dashboard mở thẳng vào danh sách này */
export type ProductFilter = ProductStatus | "all" | "lowStock";

export function useAdminProducts() {
  const router = useRouter();
  const isLowStock = useSearchParams().get("lowStock") === "true";
  const list = useListFilter<ProductStatus | "all">("all");
  const [category, setCategory] = useState("all");
  const [setStatus, { isLoading: isUpdating }] = useSetProductStatusMutation();

  const products = useGetAdminProductsQuery(
    {
      search: list.search,
      page: list.page,
      status: isLowStock ? "ACTIVE" : list.filter,
      category: category === "all" ? undefined : category,
      lowStock: isLowStock || undefined,
    },
    { refetchOnMountOrArgChange: true },
  );

  const changeFilter = (next: ProductFilter) => {
    if (next === "lowStock") {
      list.changePage(1);
      router.replace(routes.adminLowStock, { scroll: false });
      return;
    }
    list.changeFilter(next);
    if (isLowStock) router.replace(routes.adminProducts, { scroll: false });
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
    filter: (isLowStock ? "lowStock" : list.filter) as ProductFilter,
    changeFilter,
    category,
    changeCategory: (next: string) => {
      setCategory(next);
      list.changePage(1);
    },
    toggleVisible,
    isUpdating,
  };
}
