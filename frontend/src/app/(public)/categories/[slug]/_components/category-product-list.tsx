"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronDownIcon,
  FlameIcon,
  Loader2Icon,
  RefreshCwIcon,
  SparklesIcon,
  StarIcon,
  type LucideIcon,
} from "lucide-react";
import { ProductGrid } from "@/components/product/product-grid";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProductListParams, ProductSort } from "@/types";
import { CATEGORY_PAGE_SIZE, useCategoryProductPage, useCategoryProducts } from "../_hooks/use-category-products";

const SORT_OPTIONS: { value: ProductSort; label: string; icon: LucideIcon }[] = [
  { value: "popular", label: "Phổ biến", icon: StarIcon },
  { value: "discount", label: "Khuyến mãi tốt", icon: FlameIcon },
  { value: "price_asc", label: "Giá thấp - cao", icon: ArrowUpIcon },
  { value: "price_desc", label: "Giá cao - thấp", icon: ArrowDownIcon },
  { value: "newest", label: "Mới về", icon: SparklesIcon },
];

type BaseParams = Omit<ProductListParams, "page" | "limit">;

type CategoryProductListProps = {
  params: BaseParams;
  filterKey: string;
  sort: ProductSort;
  onSortChange: (sort: ProductSort) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
};

export function CategoryProductList({
  params,
  filterKey,
  sort,
  onSortChange,
  onResetFilters,
  hasActiveFilters,
}: CategoryProductListProps) {
  const list = useCategoryProducts(params, filterKey);

  return (
    <section aria-label="Danh sách sản phẩm" className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="text-sm text-on-surface-variant" aria-live="polite">
          {list.total === undefined ? (
            "Đang tìm sản phẩm..."
          ) : (
            <>
              Tìm thấy <strong className="typo-title-sm text-on-surface tabular-nums">{list.total}</strong> sản phẩm phù hợp
            </>
          )}
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <span className="shrink-0 text-sm text-on-surface-variant">Sắp xếp:</span>
          {SORT_OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              aria-pressed={sort === value}
              onClick={() => onSortChange(value)}
              className={cn(
                "inline-flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 typo-label-lg transition active:scale-[0.98]",
                sort === value
                  ? "border-primary bg-primary text-on-primary"
                  : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary",
              )}
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>

      {list.isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <p className="typo-title-md">Không tải được danh sách sản phẩm</p>
          <Button variant="outline" onClick={list.retry}>
            <RefreshCwIcon aria-hidden />
            Thử lại
          </Button>
        </div>
      ) : list.total === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-outline-variant py-16 text-center">
          <p className="typo-title-md text-on-surface">Không có sản phẩm khớp bộ lọc</p>
          <p className="text-sm text-on-surface-variant">Thử bỏ bớt tiêu chí hoặc mở rộng khoảng giá.</p>
          {hasActiveFilters && (
            <Button variant="outline" className="h-11 px-6" onClick={onResetFilters}>
              Đặt lại bộ lọc
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {list.pages.map((page) => (
            <CategoryProductPage key={`${filterKey}-${page}`} params={params} page={page} />
          ))}
        </div>
      )}

      {list.hasMore && !list.isError && (
        <Button variant="outline" className="mx-auto h-11 px-8" onClick={list.loadMore} disabled={list.isFetching}>
          {list.isFetching ? <Loader2Icon className="animate-spin" /> : <ChevronDownIcon aria-hidden />}
          Xem thêm sản phẩm
        </Button>
      )}
    </section>
  );
}

function CategoryProductPage({ params, page }: { params: BaseParams; page: number }) {
  const { products, isLoading } = useCategoryProductPage(params, page);
  return <ProductGrid products={products} isLoading={isLoading} skeletonCount={CATEGORY_PAGE_SIZE} columns={4} />;
}
