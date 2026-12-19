"use client";

import { ChevronDownIcon } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { CategoryDetail } from "@/types";

type AttributeFilterProps = {
  attribute: CategoryDetail["filters"]["attributes"][number];
  isSelected: (code: string, slug: string) => boolean;
  onToggle: (code: string, slug: string) => void;
};

/** 1 tiêu chí (Chip xử lý, RAM...) = 1 popover chọn nhiều giá trị */
export function AttributeFilter({ attribute, isSelected, onToggle }: AttributeFilterProps) {
  const selectedCount = attribute.values.filter((v) => isSelected(attribute.code, v.slug)).length;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button type="button" className={filterChipClass(selectedCount > 0)}>
          {attribute.name}
          {selectedCount > 0 && (
            <span className="rounded-full bg-primary px-1.5 text-[11px] text-on-primary tabular-nums">{selectedCount}</span>
          )}
          <ChevronDownIcon className="size-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-2">
        <p className="px-2 pt-1 pb-2 typo-label-md text-on-surface-variant uppercase">{attribute.name}</p>
        <ul className="flex max-h-72 flex-col overflow-y-auto">
          {attribute.values.map((value) => {
            const id = `attr-${attribute.code}-${value.slug}`;
            return (
              <li key={value.slug}>
                <label
                  htmlFor={id}
                  className="flex min-h-10 cursor-pointer items-center gap-3 rounded-sm px-2 text-sm hover:bg-surface-low"
                >
                  <Checkbox
                    id={id}
                    checked={isSelected(attribute.code, value.slug)}
                    onCheckedChange={() => onToggle(attribute.code, value.slug)}
                  />
                  <span className="flex-1 text-on-surface">{value.name}</span>
                  <span className="text-xs text-on-surface-variant tabular-nums">{value.count}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </PopoverContent>
    </Popover>
  );
}

/** Kiểu chip dùng chung cho mọi nút trong hàng "Chọn theo tiêu chí" */
export function filterChipClass(active: boolean) {
  return cn(
    "inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 typo-label-lg transition active:scale-[0.98]",
    active
      ? "border-primary bg-primary/5 text-primary"
      : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary",
  );
}
