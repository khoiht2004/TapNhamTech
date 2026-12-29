"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PAYMENT_METHOD_LABEL } from "@/config/order-status";
import { routes } from "@/config/routes";
import { formatAddress } from "@/utils/address";
import { formatPrice } from "@/utils/format";
import { usePlacedOrder } from "../_hooks/use-placed-order";

export function PaymentSuccess() {
  const { order, isError } = usePlacedOrder();

  if (isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
        <p className="typo-title-md">Không tải được thông tin đơn hàng</p>
        <Button asChild className="h-11 px-6">
          <Link href={routes.profileOrders}>Xem đơn hàng của tôi</Link>
        </Button>
      </div>
    );
  }
  if (!order)
    return (
      <Loader2Icon
        className="text-on-surface-variant m-auto size-6 animate-spin"
        aria-label="Đang tải"
      />
    );

  return (
    <section className="border-outline-variant bg-surface-lowest m-auto flex w-full max-w-lg flex-col gap-6 rounded-lg border p-6 sm:p-8">
      <header className="flex flex-col items-center gap-3 text-center">
        <span className="bg-success-container text-success flex size-14 items-center justify-center rounded-full">
          <CheckIcon className="size-8" aria-hidden />
        </span>
        <h1 className="typo-headline-md text-on-surface">Đặt hàng thành công</h1>
        <p className="text-on-surface-variant text-sm">
          Shop sẽ gọi xác nhận trước khi chuẩn bị hàng.
        </p>
      </header>

      <dl className="bg-surface-low flex flex-col gap-3 rounded-lg p-4 text-sm">
        <Row label="Mã đơn hàng">
          <span className="text-primary font-mono">#{order.code}</span>
        </Row>
        <Row label={order.storeName ? "Nhận tại" : "Giao đến"}>
          {order.storeName && <span className="block font-semibold">{order.storeName}</span>}
          {!order.storeName && (
            <span className="block">{`${order.recipientName} · ${order.phone}`}</span>
          )}
          <span className="text-on-surface-variant">{formatAddress(order)}</span>
        </Row>
        {order.payment && (
          <Row label="Thanh toán">{PAYMENT_METHOD_LABEL[order.payment.method]}</Row>
        )}
        <Row label="Tổng tiền">
          <span className="typo-title-md text-primary tabular-nums">
            {formatPrice(order.total)}
          </span>
        </Row>
      </dl>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild className="h-11 sm:flex-1">
          <Link href={routes.profileOrders}>Xem đơn hàng</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 sm:flex-1">
          <Link href={routes.home}>Tiếp tục mua sắm</Link>
        </Button>
      </div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
