import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { ProductCard as Product } from "@/types";
import { ProductCard } from "./product-card";
import { ProductCardSkeleton } from "./product-card-skeleton";

type ProductGridProps = {
  products?: Product[];
  isLoading?: boolean;
  skeletonCount?: number;
  columns?: 4 | 5;
  buttonStyle?: "solid" | "soft";
  empty?: ReactNode;
};

const COLUMNS = {
  4: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
  5: "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5",
};

export function ProductGrid({
  products,
  isLoading,
  skeletonCount = 8,
  columns = 4,
  buttonStyle,
  empty = "Chưa có sản phẩm",
}: ProductGridProps) {
  if (!isLoading && products?.length === 0) {
    return <p className="py-10 text-center text-sm text-on-surface-variant">{empty}</p>;
  }

  return (
    <div className={cn("grid items-stretch gap-4", COLUMNS[columns])}>
      {isLoading
        ? Array.from({ length: skeletonCount }, (_, i) => <ProductCardSkeleton key={i} />)
        : products?.map((p) => <ProductCard key={p.id} product={p} buttonStyle={buttonStyle} />)}
    </div>
  );
}
