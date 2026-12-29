import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAdminOrdersQuery, useGetOrderStatsQuery } from "@/services/admin-order.service";
import type { OrderStatsPeriod, OrderStatus } from "@/types";

export function useAdminOrders() {
  const list = useListFilter<OrderStatus | "all">("all");
  const [period, setPeriod] = useState<OrderStatsPeriod>("day");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Đơn đang xem nằm trên URL (?order=) để link từ chuông thông báo mở thẳng đơn
  const viewingId = searchParams.get("order");
  const setViewingId = (id: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (id) params.set("order", id);
    else params.delete("order");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const orders = useGetAdminOrdersQuery(
    { status: list.filter, search: list.search, page: list.page },
    { refetchOnMountOrArgChange: true },
  );
  const stats = useGetOrderStatsQuery(period, { refetchOnMountOrArgChange: true });

  return {
    list,
    data: orders.data,
    isFetching: orders.isFetching,
    isError: orders.isError,
    retry: () => void orders.refetch(),
    period,
    setPeriod,
    // currentData: đổi kỳ thống kê thì hiện khung chờ, không giữ số của kỳ cũ
    stats: stats.currentData,
    viewingId,
    view: setViewingId,
    closeDetail: () => setViewingId(null),
  };
}
