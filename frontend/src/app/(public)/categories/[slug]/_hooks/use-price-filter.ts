import { useState } from "react";

const MILLION = 1_000_000;

/**
 * Mốc giá gợi ý chia đều theo khoảng giá thật của danh mục (làm tròn triệu),
 * thay vì cố định "dưới 25 triệu" vốn chỉ hợp với laptop.
 */
export function buildPricePresets(min: number, max: number) {
  if (max <= 0 || max - min < 2 * MILLION) return [];
  const step = (max - min) / 4;
  const marks = [1, 2, 3].map((i) => Math.round((min + step * i) / MILLION) * MILLION);
  const unique = [...new Set(marks)].filter((m) => m > min && m < max);
  const bounds = [undefined, ...unique, undefined];
  return bounds.slice(0, -1).map((from, i) => ({ min: from, max: bounds[i + 1] }));
}

/** Ô nhập giá tự do trong popover: giữ chuỗi người dùng gõ, chỉ áp dụng khi bấm "Áp dụng" */
export function usePriceFilter(current: { min?: number; max?: number }, onApply: (min?: number, max?: number) => void) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ min: "", max: "" });

  const toNumber = (v: string) => {
    const digits = v.replace(/\D/g, "");
    return digits ? Number(digits) : undefined;
  };

  const minValue = toNumber(draft.min);
  const maxValue = toNumber(draft.max);
  const isInvalid = minValue !== undefined && maxValue !== undefined && minValue > maxValue;

  return {
    open,
    // Mở popover → nạp lại giá đang áp dụng vào ô nhập
    onOpenChange: (next: boolean) => {
      if (next) setDraft({ min: current.min?.toString() ?? "", max: current.max?.toString() ?? "" });
      setOpen(next);
    },
    draft,
    setMin: (v: string) => setDraft((d) => ({ ...d, min: v })),
    setMax: (v: string) => setDraft((d) => ({ ...d, max: v })),
    isInvalid,
    pickPreset: (min?: number, max?: number) => {
      onApply(min, max);
      setOpen(false);
    },
    apply: () => {
      if (isInvalid) return;
      onApply(minValue, maxValue);
      setOpen(false);
    },
    clear: () => {
      onApply(undefined, undefined);
      setOpen(false);
    },
  };
}
