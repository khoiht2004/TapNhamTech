"use client";

import { Loader2Icon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Order } from "@/types";

const REASONS = [
  "Muốn đổi địa chỉ hoặc số điện thoại",
  "Muốn đổi sản phẩm hoặc phiên bản khác",
  "Tìm được nơi khác giá tốt hơn",
  "Đặt nhầm",
  "Không còn nhu cầu mua",
];

type CancelOrderDialogProps = {
  order: Order | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export function CancelOrderDialog({
  order,
  isLoading,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState(REASONS[0]!);

  return (
    <Dialog open={Boolean(order)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="typo-title-md">Hủy đơn {order?.code}?</DialogTitle>
          <DialogDescription>
            Đơn đã hủy không khôi phục được. Cho shop biết lý do nhé:
          </DialogDescription>
        </DialogHeader>
        <fieldset className="flex flex-col">
          <legend className="sr-only">Lý do hủy đơn</legend>
          {REASONS.map((item) => (
            <label key={item} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input
                type="radio"
                name="cancel-reason"
                checked={reason === item}
                onChange={() => setReason(item)}
                className="accent-primary size-4"
              />
              {item}
            </label>
          ))}
        </fieldset>
        <div className="flex gap-2">
          <Button variant="outline" className="h-11 flex-1" onClick={onClose}>
            Giữ đơn
          </Button>
          <Button
            variant="destructive"
            className="h-11 flex-1"
            disabled={isLoading}
            onClick={() => onConfirm(reason)}
          >
            {isLoading && <Loader2Icon className="animate-spin" />}
            Hủy đơn hàng
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
