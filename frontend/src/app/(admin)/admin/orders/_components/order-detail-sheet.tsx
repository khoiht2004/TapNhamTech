"use client";

import Link from "next/link";
import { Loader2Icon, XIcon } from "lucide-react";
import type { ReactNode } from "react";
import { OrderItems } from "@/components/order/order-items";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { OrderTimeline } from "@/components/order/order-timeline";
import { OrderTotals } from "@/components/order/order-totals";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ORDER_STATUS, PAYMENT_METHOD_LABEL, PAYMENT_STATUS_LABEL } from "@/config/order-status";
import type { AdminOrder, OrderStatus } from "@/types";
import { formatAddress } from "@/utils/address";
import { useAdminOrderDetail } from "../_hooks/use-admin-order-detail";
import { useReturnFocus } from "@/hooks/use-return-focus";
import { useCan } from "@/hooks/use-can";
import { REFUND_STATUS } from "@/config/bank";
import { routes } from "@/config/routes";
import { formatDateTime } from "@/utils/date";
import { formatPrice } from "@/utils/format";

type OrderDetailSheetProps = {
  orderId: string | null;
  isUpdating: boolean;
  onClose: () => void;
  onChangeStatus: (order: AdminOrder, status: OrderStatus) => void;
};

export function OrderDetailSheet({
  orderId,
  isUpdating,
  onClose,
  onChangeStatus,
}: OrderDetailSheetProps) {
  const returnFocus = useReturnFocus();
  const { order, isError, retry } = useAdminOrderDetail(orderId);
  const { can } = useCan();

  return (
    <Sheet open={Boolean(orderId)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        {...returnFocus}
        showCloseButton={false}
        className="bg-surface-lowest gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl"
      >
        <SheetHeader className="border-outline-variant flex-row items-center justify-between gap-3 border-b">
          <div className="flex min-w-0 flex-col">
            <SheetTitle className="typo-title-lg">Chi tiết đơn hàng</SheetTitle>
            <SheetDescription className="font-mono">
              {order ? `#${order.code}` : "Đang tải..."}
            </SheetDescription>
          </div>
          <div className="flex items-center gap-2">
            {order && <OrderStatusBadge status={order.status} />}
            <SheetClose asChild>
              <Button variant="ghost" className="size-11" aria-label="Đóng">
                <XIcon className="size-5" aria-hidden />
              </Button>
            </SheetClose>
          </div>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-4">
          {isError && (
            <div role="alert" className="flex flex-col items-center gap-3 py-8">
              Không tải được đơn hàng
              <Button variant="outline" className="h-11 px-5" onClick={retry}></Button>
            </div>
          )}
          {!order && !isError && (
            <Loader2Icon className="mx-auto my-8 size-6 animate-spin" aria-hidden />
          )}

          {order && (
            <>
              <dl className="bg-surface-low grid gap-4 rounded-lg p-4 sm:grid-cols-2">
                <Info label="Tài khoản đặt">
                  <a href={`mailto:${order.customerEmail}`} className="hover:underline">
                    {order.customerEmail}
                  </a>
                </Info>
                <Info label="Người nhận">
                  {order.recipientName} ·{" "}
                  <a href={`tel:${order.phone}`}>
                    <span className="tabular-nums hover:underline">{order.phone}</span>
                  </a>
                </Info>
                <Info label={order.storeName ? "Nhận tại cửa hàng" : "Giao đến"}>
                  {order.storeName && (
                    <strong className="block font-semibold">{order.storeName}</strong>
                  )}
                  {formatAddress(order)}
                </Info>
                {order.fulfilledStore && (
                  <Info label="Chi nhánh xuất kho">{order.fulfilledStore.name}</Info>
                )}
                {order.reservedStore && (
                  <Info label="Đang giữ hàng tại">{order.reservedStore.name}</Info>
                )}
                {order.payment && (
                  <Info label="Thanh toán">
                    {PAYMENT_METHOD_LABEL[order.payment.method]}
                    <span className="text-on-surface-variant block">
                      {PAYMENT_STATUS_LABEL[order.payment.status]}
                      {order.payment.paidAt && ` lúc ${formatDateTime(order.payment.paidAt)}`}
                    </span>
                    {order.payment.paymentCode && (
                      <span className="block font-mono text-xs">
                        Nội dung CK: {order.payment.paymentCode}
                      </span>
                    )}
                  </Info>
                )}
                {order.refunds.length > 0 && (
                  <Info label="Hoàn tiền">
                    <span className="flex flex-col gap-2">
                      {order.refunds.map((refund) => (
                        <span key={refund.id} className="flex flex-col">
                          <span>
                            <span className="font-semibold tabular-nums">
                              {formatPrice(refund.amount)}
                            </span>{" "}
                            · {REFUND_STATUS[refund.status].label}
                            {refund.processedAt && ` lúc ${formatDateTime(refund.processedAt)}`}
                          </span>
                          <span className="text-on-surface-variant text-xs">
                            {refund.note ?? refund.reason}
                          </span>
                        </span>
                      ))}
                      {can("payment.manage") &&
                        order.refunds.some((r) => r.status === "PENDING") && (
                          <Link
                            href={routes.adminRefunds}
                            className="text-primary text-xs font-medium hover:underline"
                          >
                            Xử lý ở trang Hoàn tiền
                          </Link>
                        )}
                    </span>
                  </Info>
                )}
                {order.note && <Info label="Ghi chú của khách">{order.note}</Info>}
                {order.cancelReason && <Info label="Lý do hủy / trả">{order.cancelReason}</Info>}
              </dl>
              <OrderItems items={order.items} />
              <OrderTotals {...order} />
              <section className="flex flex-col gap-3">
                <h3 className="typo-title-md">Lịch sử đơn hàng</h3>
                <OrderTimeline history={order.history} />
              </section>
            </>
          )}
        </div>

        {order && order.nextStatuses.length > 0 && can("order.update_status") && (
          <div className="border-outline-variant bg-surface-low flex flex-wrap gap-2 border-t p-4">
            {order.nextStatuses.map((status) => {
              const { label, icon: Icon } = ORDER_STATUS[status];
              const isClosing = status === "CANCELLED" || status === "RETURNED";
              return (
                <Button
                  key={status}
                  variant={isClosing ? "destructive" : "default"}
                  className="h-11 flex-1"
                  disabled={isUpdating}
                  onClick={() => onChangeStatus(order, status)}
                >
                  <Icon aria-hidden />
                  Chuyển sang: {label}
                </Button>
              );
            })}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="typo-label-md text-on-surface-variant">{label}</dt>
      <dd className="text-sm wrap-anywhere">{children}</dd>
    </div>
  );
}
