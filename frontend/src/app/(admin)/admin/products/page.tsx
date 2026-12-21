import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsView } from "./_components/products-view";

export const metadata: Metadata = { title: "Sản phẩm & Danh mục" };
export const instant = false;

export default function AdminProductsPage() {
  return (
    <Suspense>
      <ProductsView />
    </Suspense>
  );
}
