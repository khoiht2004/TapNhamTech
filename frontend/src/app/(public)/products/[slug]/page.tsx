import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetailSkeleton } from "./_components/product-detail-skeleton";
import { ProductDetail } from "./_components/product-detail";

export const metadata: Metadata = {
  title: "Chi tiết sản phẩm",
  description: "Giá, phiên bản, thông số kỹ thuật và đánh giá thật từ khách đã mua tại Tạp Nham Tech.",
};

/**
 * cacheComponents: slug chỉ biết lúc request (không có generateStaticParams)
 * → đọc params bên trong <Suspense>, khung trang vẫn prerender được.
 */
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      {params.then(({ slug }) => (
        <ProductDetail slug={slug} />
      ))}
    </Suspense>
  );
}
