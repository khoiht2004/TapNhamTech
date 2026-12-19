"use client";

import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatPrice } from "@/utils/format";
import { buildPricePresets, usePriceFilter } from "../_hooks/use-price-filter";
import { filterChipClass } from "./attribute-filter";

type PriceFilterProps = {
  range: { min: number; max: number };
  value: { min?: number; max?: number };
  onApply: (min?: number, max?: number) => void;
};

const short = (n: number) => `${Math.round(n / 1_000_000)} triệu`;

function presetLabel(min?: number, max?: number) {
  if (min === undefined && max !== undefined) return `Dưới ${short(max)}`;
  if (max === undefined && min !== undefined) return `Trên ${short(min)}`;
  return `${short(min!)} – ${short(max!)}`;
}

function currentLabel({ min, max }: { min?: number; max?: number }) {
  if (min === undefined && max === undefined) return "Khoảng giá";
  if (min === undefined) return `Dưới ${formatPrice(max!)}`;
  if (max === undefined) return `Từ ${formatPrice(min)}`;
  return `${formatPrice(min)} – ${formatPrice(max)}`;
}

export function PriceFilter({ range, value, onApply }: PriceFilterProps) {
  const price = usePriceFilter(value, onApply);
  const presets = buildPricePresets(range.min, range.max);
  const isActive = value.min !== undefined || value.max !== undefined;

  return (
    <Popover open={price.open} onOpenChange={price.onOpenChange}>
      <PopoverTrigger asChild>
        <button type="button" className={filterChipClass(isActive)}>
          <span className="tabular-nums">{currentLabel(value)}</span>
          <ChevronDownIcon className="size-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="flex w-80 flex-col gap-3">
        <p className="text-xs text-on-surface-variant tabular-nums">
          Giá trong danh mục: {formatPrice(range.min)} – {formatPrice(range.max)}
        </p>
        {presets.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={`${p.min}-${p.max}`}
                type="button"
                onClick={() => price.pickPreset(p.min, p.max)}
                className={filterChipClass(value.min === p.min && value.max === p.max)}
              >
                {presetLabel(p.min, p.max)}
              </button>
            ))}
          </div>
        )}
        <form
          className="flex flex-col gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            price.apply();
          }}
        >
          <div className="flex items-center gap-2">
            <label className="flex flex-1 flex-col gap-1 text-xs text-on-surface-variant">
              Từ (₫)
              <Input
                inputMode="numeric"
                value={price.draft.min}
                onChange={(e) => price.setMin(e.target.value)}
                placeholder="0"
                className="h-10"
              />
            </label>
            <label className="flex flex-1 flex-col gap-1 text-xs text-on-surface-variant">
              Đến (₫)
              <Input
                inputMode="numeric"
                value={price.draft.max}
                onChange={(e) => price.setMax(e.target.value)}
                placeholder={String(range.max)}
                className="h-10"
              />
            </label>
          </div>
          {price.isInvalid && <p className="text-xs text-destructive">Giá “Từ” phải nhỏ hơn hoặc bằng giá “Đến”.</p>}
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="h-10 flex-1" onClick={price.clear}>
              Bỏ lọc giá
            </Button>
            <Button type="submit" className="h-10 flex-1" disabled={price.isInvalid}>
              Áp dụng
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  );
}
