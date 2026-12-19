"use client";

import Link from "next/link";
import { FolderSearchIcon, RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useGetCategoryQuery } from "@/services/catalog.service";
import { useCategoryFilters } from "../_hooks/use-category-filters";
import { CategoryFilterPanel } from "./category-filter-panel";
import { CategoryHeader } from "./category-header";
import { CategoryProductList } from "./category-product-list";
import { CategorySkeleton } from "./category-skeleton";

export function CategoryView({ slug }: { slug: string }) {
  const { data: category, isLoading, isError, error, refetch } = useGetCategoryQuery(slug);
  const filterState = useCategoryFilters(slug);

  if (isLoading) return <CategorySkeleton />;

  if (isError && typeof error === "object" && error !== null && "status" in error && error.status === 404) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <FolderSearchIcon className="size-12 text-on-surface-variant" aria-hidden />
        <h1 className="typo-title-lg">Không tìm thấy danh mục</h1>
        <p className="text-sm text-on-surface-variant">Danh mục có thể đã được đổi tên hoặc tạm ẩn.</p>
        <Button asChild className="h-11 px-6">
          <Link href={routes.home}>Về trang chủ</Link>
        </Button>
      </div>
    );
  }

  if (isError || !category) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <p className="typo-title-md">Không tải được danh mục</p>
        <Button variant="outline" onClick={refetch}>
          <RefreshCwIcon aria-hidden />
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <CategoryHeader category={category} />
      <CategoryFilterPanel filters={category.filters} state={filterState} />
      <CategoryProductList
        params={filterState.apiParams}
        filterKey={filterState.filterKey}
        sort={filterState.filters.sort}
        onSortChange={filterState.setSort}
        onResetFilters={filterState.reset}
        hasActiveFilters={filterState.activeCount > 0}
      />
    </div>
  );
}
