"use client";

import { Loader2Icon } from "lucide-react";
import { OrderTimeline } from "@/components/order/order-timeline";
import { OrderTotals } from "@/components/order/order-totals";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/config/order-status";
import Link from "next/link";
import { routes } from "@/config/routes";
import { formatAddress } from "@/utils/address";
import { formatPrice } from "@/utils/format";
import { useOrderDetail } from "../_hooks/use-order-detail";
import { OrderItems } from "@/components/order/order-items";

export function OrderDetailDialog({
  orderId,
  onClose,
}: {
  orderId: string | null;
  onClose: () => void;
}) {
  const { order, isError, retry } = useOrderDetail(orderId);

  return (
    <Dialog open={Boolean(orderId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] gap-6 overflow-y-auto p-5 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle className="typo-title-lg">Chi tiết đơn hàng</DialogTitle>
          <DialogDescription className="font-mono">
            {order ? `#${order.code}` : "Đang tải..."}
          </DialogDescription>
        </DialogHeader>

        {isError && (
          <div className="flex flex-col items-center gap-3 py-8">
            Không tải được đơn hàng
            <Button variant="outline" onClick={retry}>
              Thử lại
            </Button>
          </div>
        )}
        {!order && !isError && (
          <Loader2Icon className="mx-auto my-8 size-6 animate-spin" aria-hidden />
        )}

        {order && (
          <>
            <OrderTimeline history={order.history} />
            <dl className="bg-surface-low flex flex-col gap-4 rounded-lg p-4">
              <div className="flex flex-col gap-1">
                <dt className="typo-label-md text-on-surface-variant">
                  {order.storeName ? "Nhận tại cửa hàng" : "Giao đến"}
                </dt>
                <dd className="text-sm">
                  {order.storeName && (
                    <span className="block font-semibold">{order.storeName}</span>
                  )}
                  {order.recipientName} · <span className="tabular-nums">{order.phone}</span>
                  <span className="text-on-surface-variant block">{formatAddress(order)}</span>
                </dd>
              </div>
              {order.payment && (
                <div className="flex flex-col gap-1">
                  <dt className="typo-label-md text-on-surface-variant">Thanh toán</dt>
                  <dd className="text-sm">
                    {PAYMENT_METHOD_LABEL[order.payment.method]}
                    <span className="text-on-surface-variant block">
                      {PAYMENT_STATUS_LABEL[order.payment.status]}
                    </span>
                    {order.payment.method === "BANK_TRANSFER" &&
                      order.payment.status === "PENDING" &&
                      order.status === "PENDING" && (
                        <Link
                          href={routes.paymentTransfer(order.id)}
                          className="text-primary font-semibold hover:underline"
                        >
                          Thanh toán ngay
                        </Link>
                      )}
                    {order.refunds?.map((refund, i) => (
                      <span
                        key={i}
                        className={
                          refund.status === "DONE" ? "text-success block" : "text-warning block"
                        }
                      >
                        {refund.status === "DONE"
                          ? `Shop đã hoàn ${formatPrice(refund.amount)}`
                          : `Shop đang hoàn ${formatPrice(refund.amount)} cho bạn`}
                      </span>
                    ))}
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
