import type { ReactNode } from "react";
import { PercentIcon, TicketPercentIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Coupon } from "@/types";
import { formatPrice } from "@/utils/format";

type CouponCardProps = {
  coupon: Coupon;
  /** Mã không còn dùng được: hiện nhạt hơn */
  isMuted?: boolean;
  /** Dòng dưới cùng: hạn dùng, nút bấm */
  footer: ReactNode;
};

export function CouponCard({ coupon, isMuted, footer }: CouponCardProps) {
  const { code, type, value, maxDiscount, minOrderValue, description } = coupon;
  const Icon = type === "PERCENT" ? PercentIcon : TicketPercentIcon;

  return (
    <li className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-5">
      <div className="flex flex-1 items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col items-start gap-1.5">
          <span
            className={cn(
              "rounded-sm px-2 py-0.5 font-mono text-xs font-semibold wrap-anywhere",
              isMuted
                ? "bg-surface-container text-on-surface-variant"
                : "bg-secondary-container text-on-secondary-container",
            )}
          >
            {code}
          </span>
          <h2 className={cn("typo-title-lg tabular-nums", isMuted ? "text-on-surface-variant" : "text-primary")}>
            Giảm {type === "PERCENT" ? `${value}%` : formatPrice(value)}
          </h2>
          <p className="text-sm text-pretty text-on-surface-variant">
            {minOrderValue > 0 ? `Đơn từ ${formatPrice(minOrderValue)}` : "Áp dụng cho mọi đơn"}
            {maxDiscount !== null && `, giảm tối đa ${formatPrice(maxDiscount)}`}
          </p>
          {description && <p className="text-xs text-pretty text-on-surface-variant">{description}</p>}
        </div>
        <Icon className={cn("size-6 shrink-0", isMuted ? "text-outline" : "text-tnt-secondary")} aria-hidden />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-outline-variant pt-4 text-xs text-on-surface-variant tabular-nums">
        {footer}
      </div>
    </li>
  );
}
