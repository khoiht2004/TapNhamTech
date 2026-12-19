"use client";

import { Loader2Icon } from "lucide-react";
import { OrderTotals } from "@/components/order/order-totals";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ORDER_STATUS, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/config/order-status";
import { cn } from "@/lib/utils";
import type { OrderDetail } from "@/types";
import { formatAddress } from "@/utils/address";
import { formatTime, formatVN } from "@/utils/date";
import { useOrderDetail } from "../_hooks/use-order-detail";
import { OrderItems } from "./order-items";

export function OrderDetailDialog({ orderId, onClose }: { orderId: string | null; onClose: () => void }) {
  const { order, isError, retry } = useOrderDetail(orderId);

  return (
    <Dialog open={Boolean(orderId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="typo-title-lg">Chi tiết đơn hàng</DialogTitle>
          <DialogDescription className="font-mono">{order ? `#${order.code}` : "Đang tải..."}</DialogDescription>
        </DialogHeader>

        {isError && (
          <div className="flex flex-col items-center gap-3 py-8">
            Không tải được đơn hàng
            <Button variant="outline" onClick={retry}>
              Thử lại
            </Button>
          </div>
        )}
        {!order && !isError && <Loader2Icon className="mx-auto my-8 size-6 animate-spin" aria-hidden />}

        {order && (
          <>
            <OrderTimeline history={order.history} />
            <dl className="flex flex-col gap-4 rounded-lg bg-surface-low p-4">
              <div className="flex flex-col gap-1">
                <dt className="typo-label-md text-on-surface-variant">
                  {order.storeName ? "Nhận tại cửa hàng" : "Giao đến"}
                </dt>
                <dd className="text-sm">
                  {order.storeName && <span className="block font-semibold">{order.storeName}</span>}
                  {order.recipientName} · <span className="tabular-nums">{order.phone}</span>
                  <span className="block text-on-surface-variant">{formatAddress(order)}</span>
                </dd>
              </div>
              {order.payment && (
                <div className="flex flex-col gap-1">
                  <dt className="typo-label-md text-on-surface-variant">Thanh toán</dt>
                  <dd className="text-sm">
                    {PAYMENT_METHOD_LABEL[order.payment.method]}
                    <span className="block text-on-surface-variant">{PAYMENT_STATUS_LABEL[order.payment.status]}</span>
                  </dd>
                </div>
              )}
              {order.note && (
                <div className="flex flex-col gap-1 sm:col-span-2">
                  <dt className="typo-label-md text-on-surface-variant">Ghi chú</dt>
                  <dd className="text-sm">{order.note}</dd>
                </div>
              )}
            </dl>
            <OrderItems items={order.items} />
            <OrderTotals {...order} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function OrderTimeline({ history }: { history: OrderDetail["history"] }) {
  return (
    <ol className="flex flex-col">
      {history.map((step, i) => {
        const isLatest = i === history.length - 1;
        return (
          <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
            {!isLatest && <span className="absolute top-4 bottom-0 left-1.25 w-px bg-outline-variant" aria-hidden />}
            <span
              className={cn("mt-1.5 size-2.75 shrink-0 rounded-full", isLatest ? "bg-primary" : "bg-outline-variant")}
              aria-hidden
            />
            <div>
              <p className={cn("text-sm", isLatest && "font-semibold")}>{ORDER_STATUS[step.status].label}</p>
              <p className="text-xs text-on-surface-variant">
                <time dateTime={step.createdAt} className="tabular-nums">
                  {formatVN(step.createdAt)} {formatTime(step.createdAt)}
                </time>
                {step.note && ` · ${step.note}`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
