import { skipToken } from "@reduxjs/toolkit/query/react";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGetOrderQuery } from "@/services/order.service";

export function useOrderDetail(id: string | null) {
  const { user } = useCurrentUser();
  // currentData: mở đơn khác thì không nháy nội dung đơn vừa xem
  const { currentData: order, isError, refetch } = useGetOrderQuery(
    user && id ? { userId: user.id, params: { id } } : skipToken,
    { refetchOnMountOrArgChange: true },
  );
  return { order, isError: isError && !order, retry: () => void refetch() };
}
