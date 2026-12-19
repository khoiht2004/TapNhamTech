"use client";

import Image from "next/image";
import { FilterIcon, PackageCheckIcon, RotateCcwIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CategoryDetail } from "@/types";
import type { useCategoryFilters } from "../_hooks/use-category-filters";
import { AttributeFilter, filterChipClass } from "./attribute-filter";
import { PriceFilter } from "./price-filter";

type CategoryFilterPanelProps = {
  filters: CategoryDetail["filters"];
  state: ReturnType<typeof useCategoryFilters>;
};

export function CategoryFilterPanel({ filters, state }: CategoryFilterPanelProps) {
  const { filters: selected } = state;

  return (
    <section
      aria-label="Bộ lọc sản phẩm"
      className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-5"
    >
      {filters.brands.length > 1 && (
        <FilterRow title="Thương hiệu">
          <div className="flex flex-wrap gap-2">
            {filters.brands.map((brand) => {
              const active = selected.brand.includes(brand.slug);
              return (
                <button
                  key={brand.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => state.toggleBrand(brand.slug)}
                  className={cn(filterChipClass(active), "uppercase")}
                >
                  {brand.name}
                  <span className="text-xs font-normal text-on-surface-variant normal-case tabular-nums">
                    {brand.count}
                  </span>
                </button>
              );
            })}
          </div>
        </FilterRow>
      )}

      {filters.series.length > 0 && (
        <FilterRow title="Chọn theo dòng">
          <ul className="-mx-1 flex gap-3 flex-wrap px-1 pb-1">
            {filters.series.map((series) => {
              const active = selected.series.includes(series.slug);
              return (
                <li key={series.slug} className="snap-start">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => state.toggleSeries(series.slug)}
                    className={cn(
                      "group flex w-44 cursor-pointer items-center gap-3 rounded-lg border p-2 text-left transition active:scale-[0.98]",
                      active ? "border-primary bg-primary/5" : "border-outline-variant hover:border-primary",
                    )}
                  >
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-sm bg-surface-low">
                      {series.imageUrl && (
                        <Image
                          src={series.imageUrl}
                          alt=""
                          fill
                          sizes="48px"
                          className="object-contain p-1 transition-transform duration-200 group-hover:scale-[1.03]"
                        />
                      )}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className={cn("truncate typo-title-sm", active ? "text-primary" : "text-on-surface")}>
                        {series.name}
                      </span>
                      <span className="text-xs text-on-surface-variant tabular-nums">{series.count} mẫu</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </FilterRow>
      )}

      <FilterRow
        title="Chọn theo tiêu chí"
        action={
          state.activeCount > 0 && (
            <button
              type="button"
              onClick={state.reset}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1 typo-label-lg text-primary hover:underline"
            >
              <RotateCcwIcon className="size-4" aria-hidden />
              Đặt lại bộ lọc ({state.activeCount})
            </button>
          )
        }
      >
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-surface-low px-3 typo-label-lg text-on-surface-">
            <FilterIcon className="size-4" aria-hidden />
            Bộ lọc
          </span>
          <button
            type="button"
            aria-pressed={selected.inStock}
            onClick={state.toggleInStock}
            className={filterChipClass(selected.inStock)}
          >
            <PackageCheckIcon className="size-4" aria-hidden />
            Sẵn hàng
          </button>
          <PriceFilter
            range={filters.priceRange}
            value={{ min: selected.minPrice, max: selected.maxPrice }}
            onApply={state.setPrice}
          />
          {filters.attributes.map((attribute) => (
            <AttributeFilter
              key={attribute.code}
              attribute={attribute}
              isSelected={state.isAttrSelected}
              onToggle={state.toggleAttr}
            />
          ))}
        </div>
      </FilterRow>
    </section>
  );
}

function FilterRow({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <h2 className="typo-title-sm text-on-surface">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
