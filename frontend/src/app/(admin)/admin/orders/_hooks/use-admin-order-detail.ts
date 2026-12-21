import { skipToken } from "@reduxjs/toolkit/query/react";
import { useGetAdminOrderQuery } from "@/services/admin-order.service";

export function useAdminOrderDetail(id: string | null) {
  // currentData: mở đơn khác thì không nháy nội dung đơn vừa xem
  const { currentData: order, isError, refetch } = useGetAdminOrderQuery(id ?? skipToken, {
    refetchOnMountOrArgChange: true,
  });
  return { order, isError: isError && !order, retry: () => void refetch() };
}
