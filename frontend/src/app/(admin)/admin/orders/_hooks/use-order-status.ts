import { useState } from "react";
import { toast } from "sonner";
import { ORDER_STATUS } from "@/config/order-status";
import { useUpdateOrderStatusMutation } from "@/services/admin-order.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminOrder, OrderStatus } from "@/types";

export type ClosingOrder = { id: string; code: string; status: "CANCELLED" | "RETURNED" };
export type ConfirmingOrder = { id: string; code: string; defaultStoreId?: string | null };

/** Đổi trạng thái đơn. Xác nhận phải chọn chi nhánh xuất kho; hủy và trả hàng phải nhập lý do trước */
export function useOrderStatus() {
  const [update, { isLoading }] = useUpdateOrderStatusMutation();
  const [closing, setClosing] = useState<ClosingOrder | null>(null);
  const [confirming, setConfirming] = useState<ConfirmingOrder | null>(null);

  const submit = async (
    order: Pick<AdminOrder, "id" | "code">,
    status: OrderStatus,
    options?: { reason?: string; storeId?: string },
  ) => {
    try {
      await update({ id: order.id, status, ...options }).unwrap();
      toast.success(`Đơn ${order.code}: ${ORDER_STATUS[status].label}`);
      setClosing(null);
      setConfirming(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái đơn"));
    }
  };

  return {
    isUpdating: isLoading,
    changeStatus: (order: AdminOrder, status: OrderStatus) => {
      if (status === order.status) return;
      if (status === "CONFIRMED") {
        setConfirming({ id: order.id, code: order.code, defaultStoreId: order.pickupStore?.id ?? null });
      } else if (status === "CANCELLED" || status === "RETURNED") {
        setClosing({ id: order.id, code: order.code, status });
      } else {
        void submit(order, status);
      }
    },
    confirming,
    cancelConfirming: () => setConfirming(null),
    confirmOrder: (storeId: string) => confirming && void submit(confirming, "CONFIRMED", { storeId }),
    closing,
    cancelClosing: () => setClosing(null),
    confirmClosing: (reason: string) => closing && void submit(closing, closing.status, { reason }),
  };
}
