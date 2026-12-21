import { useGetDashboardQuery } from "@/services/admin-order.service";

/** Chênh lệch % so với tháng trước, null khi tháng trước chưa có doanh thu */
function compareRevenue({ current, previous }: { current: number; previous: number }) {
  if (previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export function useDashboard() {
  const { data, isError, refetch } = useGetDashboardQuery(undefined, { refetchOnMountOrArgChange: true });
  const chart = data?.chart ?? [];

  return {
    data,
    isError: isError && !data,
    retry: () => void refetch(),
    revenueChange: data ? compareRevenue(data.revenue) : null,
    averageRevenue: chart.length ? Math.round(chart.reduce((sum, d) => sum + d.revenue, 0) / chart.length) : 0,
  };
}
