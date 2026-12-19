import { skipToken } from "@reduxjs/toolkit/query/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useDebounce } from "@/hooks/use-debounce";
import { getErrorMessage } from "@/services/base-query";
import { useCancelOrderMutation, useGetOrdersQuery, useReorderMutation } from "@/services/order.service";
import { useAppDispatch } from "@/store/hooks";
import { setCartOpen } from "@/store/slices/cart.slice";
import type { Order, OrderFilter } from "@/types";

export function useOrders() {
  const dispatch = useAppDispatch();
  const { user } = useCurrentUser();
  const [status, setStatus] = useState<OrderFilter>("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [cancelRequest, { isLoading: isCancelling }] = useCancelOrderMutation();
  const [reorderRequest, { isLoading: isReordering }] = useReorderMutation();

  const search = useDebounce(keyword.trim());
  const { data, isFetching, isError, refetch } = useGetOrdersQuery(
    user ? { userId: user.id, params: { status, search: search || undefined, page } } : skipToken,
    { refetchOnMountOrArgChange: true },
  );

  const confirmCancel = async (reason: string) => {
    if (!cancelling) return;
    try {
      await cancelRequest({ id: cancelling.id, reason }).unwrap();
      toast.success(`Đã hủy đơn ${cancelling.code}`);
      setCancelling(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không hủy được đơn hàng"));
    }
  };

  const reorder = async (id: string) => {
    try {
      const { added, skipped } = await reorderRequest(id).unwrap();
      if (skipped.length > 0) {
        toast.warning(added > 0 ? "Một số sản phẩm không thêm được" : "Không thêm được sản phẩm nào", {
          description: `Hết hàng hoặc đã đủ số lượng trong giỏ: ${skipped.join(", ")}`,
          duration: 6000,
        });
      }
      if (added > 0) dispatch(setCartOpen(true));
    } catch (error) {
      toast.error(getErrorMessage(error, "Không mua lại được đơn này"));
    }
  };

  return {
    data,
    isLoading: isFetching && !data,
    isFetching,
    isError: isError && !data,
    retry: () => void refetch(),
    status,
    changeStatus: (next: OrderFilter) => {
      setStatus(next);
      setPage(1);
    },
    keyword,
    changeKeyword: (next: string) => {
      setKeyword(next);
      setPage(1);
    },
    changePage: setPage,
    viewingId,
    view: setViewingId,
    closeDetail: () => setViewingId(null),
    cancelling,
    askCancel: setCancelling,
    closeCancel: () => setCancelling(null),
    confirmCancel,
    isCancelling,
    reorder,
    isReordering,
  };
}
