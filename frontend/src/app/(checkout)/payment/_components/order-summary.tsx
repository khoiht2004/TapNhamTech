import Image from "next/image";
import { Loader2Icon, LockIcon } from "lucide-react";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { OrderTotals } from "@/components/order/order-totals";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { OrderPreview } from "@/types";
import { formatPrice } from "@/utils/format";
import type { usePayment } from "../_hooks/use-payment";
import { CouponBox } from "./coupon-box";

type OrderSummaryProps = { payment: ReturnType<typeof usePayment>; preview: OrderPreview };

export function OrderSummary({ payment, preview }: OrderSummaryProps) {
  const { isUpdating, isPlacing, blockedReason } = payment;

  return (
    <section
      aria-labelledby="order-summary-title"
      className="overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest lg:sticky lg:top-6"
    >
      <div className="flex items-center justify-between gap-3 border-b border-outline-variant bg-surface-low px-4 py-4 sm:px-6">
        <h2 id="order-summary-title" className="typo-headline-sm text-on-surface">
          Đơn hàng của bạn
        </h2>
        <span className="rounded-full bg-surface-variant px-2.5 py-1 typo-label-md tabular-nums">
          {preview.items.length} sản phẩm
        </span>
      </div>

      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <ul className="flex flex-col gap-4">
          {preview.items.map((item) => (
            <li key={item.variantId} className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                {item.thumbnailUrl && (
                  <Image
                    src={item.thumbnailUrl}
                    alt=""
                    width={56}
                    height={56}
                    className="size-14 shrink-0 rounded-sm border border-outline-variant object-contain"
                  />
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="line-clamp-2 typo-title-sm text-on-surface">{item.name}</span>
                  <span className="line-clamp-1 text-xs text-on-surface-variant">{item.variantName}</span>
                  <span className="typo-title-sm text-primary tabular-nums">{formatPrice(item.unitPrice)}</span>
                </div>
                <QuantityStepper
                  size="sm"
                  label={item.name}
                  value={item.quantity}
                  max={item.maxQuantity}
                  disabled={isUpdating || isPlacing}
                  onChange={(quantity) => payment.changeQuantity(item, quantity)}
                />
              </div>
              {item.quantity > item.maxQuantity && (
                <p className="text-xs text-destructive">
                  {item.maxQuantity === 0 ? "Sản phẩm đã hết hàng" : `Chỉ còn ${item.maxQuantity} sản phẩm`}
                </p>
              )}
            </li>
          ))}
        </ul>

        <CouponBox
          key={payment.couponSource}
          preview={preview}
          coupons={payment.coupons}
          applied={payment.couponCode}
          onApply={payment.setCouponCode}
        />

        <div className={cn("transition-opacity", isUpdating && "opacity-60")}>
          <OrderTotals {...preview} couponCode={preview.coupon?.code} />
        </div>

        <div className="flex flex-col gap-2">
          <Button className="h-12 w-full typo-title-sm" disabled={!payment.canPlace} onClick={() => payment.placeOrder()}>
            {isPlacing ? <Loader2Icon className="animate-spin" /> : <LockIcon aria-hidden />}
            {isPlacing ? "Đang đặt hàng..." : `Hoàn tất đặt hàng · ${formatPrice(preview.total)}`}
          </Button>
          {blockedReason && !isPlacing && (
            <p className="text-center text-xs text-on-surface-variant">{blockedReason}</p>
          )}
        </div>
      </div>
    </section>
  );
}
