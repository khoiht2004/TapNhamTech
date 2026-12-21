import type { FlashSaleProgress as Progress } from "@/types";

/** Thanh "đã bán x/y suất" của giá flash sale */
export function FlashSaleProgress({ progress: { soldCount, quantity } }: { progress: Progress }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary-container" aria-hidden>
        <div className="h-full rounded-full bg-sale" style={{ width: `${(soldCount / quantity) * 100}%` }} />
      </div>
      <p className="text-xs text-on-secondary-container tabular-nums">
        Đã bán {soldCount}/{quantity} suất giá sốc
      </p>
    </div>
  );
}
