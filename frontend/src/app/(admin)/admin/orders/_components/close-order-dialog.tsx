"use client";

import { SubmitButton } from "@/components/form/submit-button";
import { TextareaField } from "@/components/form/textarea-field";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCloseOrderForm } from "../_hooks/use-close-order-form";
import type { ClosingOrder } from "../_hooks/use-order-status";
import { useReturnFocus } from "@/hooks/use-return-focus";

type CloseOrderDialogProps = {
  order: ClosingOrder | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

/** Hủy đơn hoặc nhận hàng trả: bắt buộc có lý do, khách đọc được lý do này */
export function CloseOrderDialog({ order, isLoading, onClose, onConfirm }: CloseOrderDialogProps) {
  const returnFocus = useReturnFocus();
  const { register, onSubmit, error } = useCloseOrderForm(onConfirm);
  const isReturn = order?.status === "RETURNED";

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent {...returnFocus} showCloseButton={false} className="p-6 sm:max-w-md">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <DialogHeader>
            <DialogTitle className="typo-title-md">
              {isReturn ? "Nhận hàng trả của đơn" : "Hủy đơn"} {order?.code}?
            </DialogTitle>
            <DialogDescription>
              Sản phẩm được cộng lại vào kho và lượt dùng coupon được hoàn. Không thể hoàn tác thao
              tác này.
            </DialogDescription>
          </DialogHeader>
          <TextareaField
            label="Lý do (khách hàng sẽ nhìn thấy) *"
            rows={3}
            maxLength={200}
            error={error}
            {...register("reason")}
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-11 flex-1" onClick={onClose}>
              Để sau
            </Button>
            <SubmitButton variant="destructive" className="w-auto flex-1" isLoading={isLoading}>
              {isReturn ? "Xác nhận trả hàng" : "Hủy đơn"}
            </SubmitButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
