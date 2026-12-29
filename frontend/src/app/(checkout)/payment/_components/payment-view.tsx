"use client";

import Link from "next/link";
import { ShoppingCartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { usePayment } from "../_hooks/use-payment";
import { DeliverySection } from "./delivery-section";
import { OrderSummary } from "./order-summary";
import { PaymentMethodSection } from "./payment-method-section";
import { PaymentSkeleton } from "./payment-skeleton";

export function PaymentView() {
  const payment = usePayment();
  const { preview } = payment;

  if (payment.errorMessage) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 py-20 text-center">
        <p className="typo-title-md">{payment.errorMessage}</p>
        <div className="flex gap-2">
          <Button variant="outline" className="h-11 px-5" onClick={payment.retry}>
            Thử lại
          </Button>
          <Button asChild className="h-11 px-5">
            <Link href={routes.home}>Về trang chủ</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!preview) return <PaymentSkeleton />;

  if (preview.items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center">
        <ShoppingCartIcon className="text-on-surface-variant size-12" aria-hidden />
        <h1 className="typo-title-lg">Giỏ hàng đang trống</h1>
        <p className="text-on-surface-variant text-sm">
          Thêm vài món vào giỏ rồi quay lại thanh toán nhé.
        </p>
        <Button asChild className="mt-2 h-11 px-6">
          <Link href={routes.home}>Tiếp tục mua sắm</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-8">
      <h1 className="sr-only">Thanh toán</h1>
      <div className="flex min-w-0 flex-col gap-6">
        <DeliverySection
          delivery={payment.delivery}
          form={payment.form}
          fulfillingStoreIds={payment.fulfillingStoreIds}
        />
        <PaymentMethodSection
          value={payment.paymentMethod}
          onChange={payment.setPaymentMethod}
          bankTransferEnabled={payment.bankTransferEnabled}
          holdMinutes={payment.holdMinutes}
        />
      </div>
      <OrderSummary payment={payment} preview={preview} />
    </div>
  );
}
