"use client";

import { ProductGrid } from "@/components/product/product-grid";
import { HOME_PAGE_SIZE } from "@/constants";
import { useProductPage } from "../_hooks/use-product-catalog";

type ProductPageProps = { tab: string; page: number };

export function ProductPage({ tab, page }: ProductPageProps) {
  const { products, isLoading } = useProductPage(tab, page);
  return (
    <ProductGrid
      products={products}
      isLoading={isLoading}
      skeletonCount={HOME_PAGE_SIZE}
      columns={5}
      empty="Danh mục này chưa có sản phẩm"
    />
  );
}
