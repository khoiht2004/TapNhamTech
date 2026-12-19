"use client";

import { LayersIcon } from "lucide-react";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import { routes } from "@/config/routes";
import { useGetSimilarProductsQuery } from "@/services/catalog.service";

type SimilarProductsProps = { slug: string; categorySlug?: string };

export function SimilarProducts({ slug, categorySlug }: SimilarProductsProps) {
  const { data, isLoading, isError } = useGetSimilarProductsQuery({ slug, limit: 10 });

  // Lỗi hoặc không có gợi ý: ẩn hẳn khối, trang chi tiết vẫn dùng được bình thường
  if (isError || (!isLoading && !data?.length)) return null;

  return (
    <section aria-label="Sản phẩm tương tự" className="flex flex-col gap-5">
      <SectionHeading
        title="Sản phẩm tương tự"
        icon={LayersIcon}
        href={categorySlug ? routes.category(categorySlug) : undefined}
        linkLabel="Xem cả danh mục"
      />
      <ProductGrid products={data} isLoading={isLoading} skeletonCount={5} columns={5} />
    </section>
  );
}
