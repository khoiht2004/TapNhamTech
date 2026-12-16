import Link from "next/link";
import { ArrowLeftRightIcon, ChevronRightIcon, LayoutGridIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryIcon } from "@/config/category-icons";
import { routes } from "@/config/routes";
import type { CategoryNode } from "@/types";

type CategorySidebarProps = { categories: CategoryNode[]; isLoading: boolean };

export function CategorySidebar({ categories, isLoading }: CategorySidebarProps) {
  return (
    <aside className="flex flex-col justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4">
      <div>
        <div className="mb-2 flex items-center justify-between border-b border-outline-variant pb-2">
          <span className="typo-title-sm text-on-surface">Danh mục sản phẩm</span>
          <LayoutGridIcon className="size-4 text-primary" aria-hidden />
        </div>
        <ul className="flex flex-col gap-0.5">
          {isLoading &&
            Array.from({ length: 8 }, (_, i) => (
              <li key={i}>
                <Skeleton className="my-1 h-7 w-full" />
              </li>
            ))}
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.slug);
            return (
              <li key={category.id}>
                <Link
                  href={routes.category(category.slug)}
                  className="flex items-center justify-between rounded-sm px-3 py-2 text-sm text-on-surface transition-colors duration-150 hover:bg-surface-low hover:text-primary"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-4 text-primary" aria-hidden />
                    {category.name}
                  </span>
                  <ChevronRightIcon className="size-4 text-on-surface-variant" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="flex items-center justify-between rounded-sm bg-secondary-container p-3 text-on-secondary-container">
        <div>
          <p className="typo-label-md">Thu cũ đổi mới</p>
          <p className="text-xs">Trợ giá đến 2.000.000₫</p>
        </div>
        <ArrowLeftRightIcon className="size-5" aria-hidden />
      </div>
    </aside>
  );
}
