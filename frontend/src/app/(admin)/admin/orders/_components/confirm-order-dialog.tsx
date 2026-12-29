"use client";

import { useMemo, useState } from "react";
import { AlertTriangleIcon, CheckCircle2Icon, Loader2Icon, StoreIcon } from "lucide-react";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { cn } from "@/lib/utils";
import { useGetAdminOrderQuery } from "@/services/admin-order.service";
import type { ConfirmingOrder } from "../_hooks/use-order-status";

type ConfirmOrderDialogProps = {
  order: ConfirmingOrder | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (storeId: string) => void;
};

/** Xác nhận đơn hàng: chọn chi nhánh xuất kho (hiện rõ chi nhánh nào đủ/thiếu hàng) */
export function ConfirmOrderDialog({
  order,
  isLoading,
  onClose,
  onConfirm,
}: ConfirmOrderDialogProps) {
  const returnFocus = useReturnFocus();
  const { data: detail, isFetching } = useGetAdminOrderQuery(order?.id ?? "", { skip: !order });
  const stores = useMemo(() => detail?.fulfillmentStores ?? [], [detail?.fulfillmentStores]);
  const [pickedStoreId, setPickedStoreId] = useState<string | null>(null);

  const preferredStoreId = useMemo(() => {
    if (!order || stores.length === 0) return "";
    // Ưu tiên chi nhánh đang giữ hàng cho đơn (chọn lúc khách đặt)
    const reservedId = detail?.reservedStore?.id;
    const canUse = (id: string | null | undefined) =>
      id ? stores.find((s) => s.id === id && s.canFulfill)?.id : undefined;
    return (
      canUse(reservedId) ??
      canUse(order.defaultStoreId) ??
      stores.find((s) => s.canFulfill)?.id ??
      ""
    );
  }, [order, stores, detail?.reservedStore?.id]);

  const selectedStoreId =
    pickedStoreId && stores.some((s) => s.id === pickedStoreId && s.canFulfill)
      ? pickedStoreId
      : preferredStoreId;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStoreId) return;
    onConfirm(selectedStoreId);
  };

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent {...returnFocus} showCloseButton={false} className="p-6 sm:max-w-xl">
        <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="typo-title-md">Xác nhận đơn #{order?.code}</DialogTitle>
            <DialogDescription>
              Hàng đã được giữ sẵn ở chi nhánh đánh dấu &ldquo;Đang giữ hàng&rdquo;. Chỉ đổi chi
              nhánh khi cần (hàng lỗi, điều chuyển).
            </DialogDescription>
          </DialogHeader>

          {isFetching && !detail ? (
            <div className="flex items-center justify-center py-6">
              <Loader2Icon className="text-primary size-6 animate-spin" aria-hidden />
            </div>
          ) : (
            <div
              className="flex min-w-0 flex-col gap-2.5"
              role="radiogroup"
              aria-label="Chi nhánh xuất kho"
            >
              {stores.map((store) => {
                const selected = selectedStoreId === store.id;
                return (
                  <label
                    key={store.id}
                    className={cn(
                      "flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-lg border p-3.5 transition-colors",
                      selected
                        ? "border-primary bg-primary/5"
                        : "border-outline-variant bg-surface-lowest",
                      !store.canFulfill && "cursor-not-allowed opacity-65",
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="typo-title-sm flex min-w-0 items-center gap-2">
                        <input
                          type="radio"
                          name="fulfill-store"
                          value={store.id}
                          checked={selected}
                          disabled={!store.canFulfill}
                          onChange={() => setPickedStoreId(store.id)}
                          className="accent-primary"
                        />
                        <StoreIcon className="text-primary size-4" aria-hidden />
                        {store.name}
                        {store.id === detail?.reservedStore?.id && (
                          <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs font-medium">
                            Đang giữ hàng
                          </span>
                        )}
                      </span>
                      {store.canFulfill ? (
                        <span className="text-success inline-flex items-center gap-1 text-xs font-medium">
                          <CheckCircle2Icon className="size-3.5" aria-hidden />
                          Đủ hàng
                        </span>
                      ) : (
                        <span className="text-destructive inline-flex items-center gap-1 text-xs font-medium">
                          <AlertTriangleIcon className="size-3.5" aria-hidden />
                          Không đủ hàng
                        </span>
                      )}
                    </div>
                    {store.items && store.items.length > 0 ? (
                      <ul className="flex min-w-0 flex-col gap-1 pl-6 text-xs">
                        {store.items.map((item) => {
                          const enough = item.available >= item.required;
                          return (
                            <li
                              key={`${item.sku}-${item.variantName}`}
                              className="flex min-w-0 items-center justify-between gap-2"
                            >
                              <span
                                className="text-on-surface-variant min-w-0 flex-1 truncate"
                                title={`${item.productName} (${item.variantName})`}
                              >
                                {item.productName} ({item.variantName})
                              </span>
                              <span
                                className={cn(
                                  "shrink-0 font-medium tabular-nums",
                                  enough ? "text-success" : "text-destructive",
                                )}
                              >
                                còn {item.available} / cần {item.required}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      store.missingItems.length > 0 && (
                        <ul className="text-destructive pl-6 text-xs">
                          {store.missingItems.map((m) => (
                            <li key={`${m.productName}-${m.variantName}`}>
                              {m.productName} ({m.variantName}): còn {m.available}/{m.required}
                            </li>
                          ))}
                        </ul>
                      )
                    )}
                  </label>
                );
              })}
              {stores.length > 0 && stores.every((s) => !s.canFulfill) && (
                <p className="text-destructive text-xs">
                  Hiện chưa có chi nhánh nào đủ toàn bộ sản phẩm trong đơn. Vui lòng điều chuyển kho
                  nội bộ trước khi xác nhận.
                </p>
              )}
            </div>
          )}

          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1" onClick={onClose}>
              Để sau
            </Button>
            <SubmitButton
              className="w-auto flex-1"
              isLoading={isLoading}
              disabled={!selectedStoreId}
            >
              Xác nhận & xuất kho
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
