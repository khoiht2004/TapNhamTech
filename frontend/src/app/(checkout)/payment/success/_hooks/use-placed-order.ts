import { skipToken } from "@reduxjs/toolkit/query/react";
import { useSearchParams } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGetOrderQuery } from "@/services/order.service";

export function usePlacedOrder() {
  const id = useSearchParams().get("order");
  const { user } = useCurrentUser();
  const { data: order, isError } = useGetOrderQuery(
    user && id ? { userId: user.id, params: { id } } : skipToken,
  );
  return { order, isError: isError || !id };
}
