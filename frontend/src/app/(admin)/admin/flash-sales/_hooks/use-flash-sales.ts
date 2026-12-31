import { useState } from "react";
import { toast } from "sonner";
import {
  useGetFlashSalesQuery,
  useRemoveFlashSaleItemMutation,
  useSetFlashSaleActiveMutation,
} from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { FlashSale, FlashSaleItem } from "@/types";

type Dialog =
  | { type: "sale"; sale: FlashSale | null }
  | { type: "item"; item: FlashSaleItem | null }
  | { type: "remove"; item: FlashSaleItem }
  | null;

export function useFlashSales() {
  const { data, isFetching, isError, refetch } = useGetFlashSalesQuery(undefined, {
    refetchOnMountOrArgChange: true,
  });
  const [setActive, { isLoading: isToggling }] = useSetFlashSaleActiveMutation();
  const [removeRequest, { isLoading: isRemoving }] = useRemoveFlashSaleItemMutation();
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  // Chưa chọn thì mở đợt đang chạy, không có thì đợt mới nhất
  const selected =
    data?.find((sale) => sale.id === pickedId) ??
    data?.find((sale) => sale.status === "running") ??
    data?.[0];

  const toggleActive = async () => {
    if (!selected) return;
    try {
      await setActive({ id: selected.id, isActive: !selected.isActive }).unwrap();
      toast.success(
        selected.isActive ? "Đã tạm dừng đợt sale, giá về bình thường" : "Đã bật lại đợt sale",
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái đợt sale"));
    }
  };

  const removeItem = async () => {
    if (dialog?.type !== "remove" || !selected) return;
    try {
      await removeRequest({ saleId: selected.id, itemId: dialog.item.id }).unwrap();
      toast.success("Đã gỡ sản phẩm khỏi đợt sale");
      setDialog(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không gỡ được sản phẩm"));
    }
  };

  return {
    sales: data,
    isFetching,
    isError: isError && !data,
    retry: () => void refetch(),
    selected,
    select: setPickedId,
    toggleActive,
    isToggling,
    dialog,
    openDialog: setDialog,
    closeDialog: () => setDialog(null),
    removeItem,
    isRemoving,
  };
}
