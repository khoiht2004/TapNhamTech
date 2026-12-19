import type { Metadata } from "next";
import { Suspense } from "react";
import { CategorySkeleton } from "./_components/category-skeleton";
import { CategoryView } from "./_components/category-view";

export const metadata: Metadata = {
  title: "Danh mục sản phẩm",
  description: "Lọc theo thương hiệu, dòng máy, cấu hình và khoảng giá. Hàng chính hãng tại Tạp Nham Tech.",
};

/** slug + bộ lọc trên URL chỉ biết lúc request → đọc trong <Suspense> (cacheComponents, useSearchParams) */
export default function CategoryPage({ params }: PageProps<"/categories/[slug]">) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      {params.then(({ slug }) => (
        <CategoryView slug={slug} />
      ))}
    </Suspense>
  );
}
