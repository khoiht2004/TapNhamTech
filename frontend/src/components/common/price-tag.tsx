import { cn } from "@/lib/utils";
import { formatPrice } from "@/utils/format";

type PriceTagProps = { price: number; salePrice?: number | null; className?: string };

/** Giá bán (xanh) + giá gốc gạch ngang nếu đang giảm */
export function PriceTag({ price, salePrice, className }: PriceTagProps) {
  const hasSale = salePrice != null && salePrice < price;
  return (
    <div className={cn("flex flex-wrap items-baseline gap-x-2", className)}>
      <span className="typo-title-lg text-primary tabular-nums">
        {formatPrice(hasSale ? salePrice : price)}
      </span>
      {hasSale && (
        <span className="text-xs text-on-surface-variant tabular-nums line-through">
          {formatPrice(price)}
        </span>
      )}
    </div>
  );
}
