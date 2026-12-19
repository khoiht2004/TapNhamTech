import { formatPrice } from "@/utils/format";

type OrderTotalsProps = {
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  couponCode?: string | null;
};

/** Bảng tính tiền, dùng ở trang thanh toán và chi tiết đơn */
export function OrderTotals({ subtotal, shippingFee, discountAmount, total, couponCode }: OrderTotalsProps) {
  return (
    <div className="flex flex-col gap-4">
      <dl className="flex flex-col gap-2 border-t border-outline-variant pt-4 text-sm tabular-nums">
        <div className="flex justify-between gap-4">
          <dt className="text-on-surface-variant">Tạm tính</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-on-surface-variant">Phí vận chuyển</dt>
          <dd className={shippingFee === 0 ? "font-semibold text-success" : undefined}>
            {shippingFee === 0 ? "Miễn phí" : formatPrice(shippingFee)}
          </dd>
        </div>
        {discountAmount > 0 && (
          <div className="flex justify-between gap-4 text-tnt-secondary">
            <dt>Mã giảm giá{couponCode && ` (${couponCode})`}</dt>
            <dd>-{formatPrice(discountAmount)}</dd>
          </div>
        )}
      </dl>
      <p className="flex flex-wrap items-center justify-between gap-x-4 rounded-lg bg-surface-low px-4 py-3">
        <span className="typo-title-md text-on-surface">Tổng thanh toán</span>
        <span className="typo-headline-md text-primary tabular-nums">{formatPrice(total)}</span>
      </p>
    </div>
  );
}
