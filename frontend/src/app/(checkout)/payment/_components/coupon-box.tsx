import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { CouponOption, OrderPreview } from "@/types";
import { formatPrice } from "@/utils/format";
import { useCouponInput } from "../_hooks/use-coupon-input";

type CouponBoxProps = {
  preview: OrderPreview;
  coupons: CouponOption[];
  applied: string;
  onApply: (code: string) => void;
};

export function CouponBox({ preview, coupons, applied, onApply }: CouponBoxProps) {
  const { value, setValue, apply, clear, onSubmit } = useCouponInput(applied, onApply);

  return (
    <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
      <form onSubmit={onSubmit} className="flex flex-col gap-1.5">
        <label htmlFor="coupon" className="typo-label-md text-on-surface">
          Mã giảm giá
        </label>
        <div className="flex gap-2">
          <Input
            id="coupon"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Nhập mã"
            autoComplete="off"
            maxLength={50}
            aria-invalid={Boolean(preview.couponError)}
            aria-describedby="coupon-status"
            className="h-11 bg-surface-lowest font-mono uppercase placeholder:font-sans placeholder:normal-case"
          />
          <Button type="submit" variant="outline" className="h-11 px-5 text-primary" disabled={!value.trim()}>
            Áp dụng
          </Button>
        </div>
      </form>

      <div id="coupon-status" aria-live="polite" className="text-xs empty:hidden">
        {preview.couponError && <p className="text-destructive">{preview.couponError}</p>}
        {preview.coupon && (
          <p className="flex items-center justify-between gap-2 text-success">
            <span>
              Đã áp dụng {preview.coupon.code} (-{formatPrice(preview.discountAmount)})
            </span>
            <button type="button" onClick={clear} className="inline-flex min-h-9 cursor-pointer items-center gap-1 px-1 text-on-surface-variant hover:text-on-surface">
              <XIcon className="size-3.5" aria-hidden />
              Bỏ mã
            </button>
          </p>
        )}
      </div>

      {coupons.length > 0 && (
        <ul className="flex flex-col gap-2">
          {coupons.map(({ code, description, minOrderValue }) => {
            const isEligible = preview.subtotal >= minOrderValue;
            const isApplied = preview.coupon?.code === code;
            return (
              <li key={code}>
                <button
                  type="button"
                  disabled={!isEligible || isApplied}
                  onClick={() => apply(code)}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-sm border border-dashed px-3 py-2 text-left transition-colors enabled:cursor-pointer enabled:hover:border-primary",
                    isApplied ? "border-primary bg-surface-low" : "border-outline-variant",
                  )}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className={cn("font-mono text-xs font-semibold", isEligible ? "text-primary" : "text-on-surface-variant")}>
                      {code}
                    </span>
                    <span className="text-xs text-on-surface-variant">{description}</span>
                  </span>
                  <span className="shrink-0 typo-label-md text-on-surface-variant">
                    {isApplied ? "Đang dùng" : isEligible ? "Dùng mã" : `Đơn từ ${formatPrice(minOrderValue)}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
