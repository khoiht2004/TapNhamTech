"use client";

import { useFlashSaleCountdown } from "../_hooks/use-flash-sale-countdown";

export function FlashSaleCountdown({ endsAt, onEnd }: { endsAt: string; onEnd: () => void }) {
  const { label } = useFlashSaleCountdown(endsAt, onEnd);

  return (
    <div className="flex items-center gap-1.5 rounded-sm bg-secondary-container px-3 py-1 font-mono text-[13px] text-on-secondary-container tabular-nums">
      <span className="size-2 animate-pulse rounded-full bg-tnt-secondary" aria-hidden />
      <span>Kết thúc sau:</span>
      <span className="font-bold" suppressHydrationWarning>
        {label}
      </span>
    </div>
  );
}
