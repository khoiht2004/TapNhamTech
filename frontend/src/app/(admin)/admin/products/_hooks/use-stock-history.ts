import { useState } from "react";
import { useGetStockMovementsQuery } from "@/services/admin-product.service";

/** Lọc theo phiên bản: "all" = mọi phiên bản (Radix Select không nhận giá trị rỗng) */
export function useStockHistory(productId: string) {
  const [variant, setVariant] = useState("all");
  const [page, setPage] = useState(1);
  const query = useGetStockMovementsQuery({ productId, variant: variant === "all" ? undefined : variant, page });

  return {
    data: query.data,
    isFetching: query.isFetching,
    isError: query.isError,
    retry: () => void query.refetch(),
    variant,
    changeVariant: (next: string) => {
      setVariant(next);
      setPage(1);
    },
    changePage: setPage,
  };
}
