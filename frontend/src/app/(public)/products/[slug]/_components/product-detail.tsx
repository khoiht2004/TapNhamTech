"use client";

import Link from "next/link";
import { PackageSearchIcon, RefreshCwIcon } from "lucide-react";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useProductDetail } from "../_hooks/use-product-detail";
import { ProductCommitments } from "./product-commitments";
import { ProductDetailSkeleton } from "./product-detail-skeleton";
import { ProductGallery } from "./product-gallery";
import { ProductInfoTabs } from "./product-info-tabs";
import { ProductPurchasePanel } from "./product-purchase-panel";
import { RatingSummary } from "./rating-summary";
import { SimilarProducts } from "./similar-products";

export function ProductDetail({ slug }: { slug: string }) {
  const detail = useProductDetail(slug);
  const { product, variant } = detail;

  if (detail.isLoading) return <ProductDetailSkeleton />;

  if (detail.isNotFound) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <PackageSearchIcon className="text-on-surface-variant size-12" aria-hidden />
        <h1 className="typo-title-lg">Tiếc quá, món bạn tìm chưa có ở đây rồi!</h1>
        <p className="text-on-surface-variant text-sm">
          Không tìm được sản phẩm phù hợp với từ khóa hoặc sản phẩm có thể đã ngừng bán.
        </p>
        <Button asChild className="h-11 px-6">
          <Link href={routes.home}>Về trang chủ</Link>
        </Button>
      </div>
    );
  }

  if (detail.isError || !product || !variant) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <p className="typo-title-md">{detail.errorMessage ?? "Không tải được sản phẩm"}</p>
        <Button variant="outline" onClick={detail.retry}>
          <RefreshCwIcon aria-hidden />
          Thử lại
        </Button>
      </div>
    );
  }

  const breadcrumb = [
    ...product.categoryPath.map((c) => ({ label: c.name, href: routes.category(c.slug) })),
    { label: product.name },
  ];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-6">
        <PageBreadcrumb
          items={breadcrumb}
          className="max-w-full [&_li:last-child]:max-w-60 [&_li:last-child]:truncate"
        />

        <section
          aria-label="Thông tin mua hàng"
          className="grid items-start gap-12 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <ProductGallery images={product.images} name={product.name} />
          </div>
          {/* Dính khi cuộn trên desktop để nút mua luôn trong tầm mắt cạnh gallery */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <ProductPurchasePanel
              product={product}
              variant={variant}
              quantity={detail.quantity}
              maxQuantity={detail.maxQuantity}
              isOptionAvailable={detail.isOptionAvailable}
              onSelectOption={detail.selectOption}
              onQuantityChange={detail.changeQuantity}
              isAdding={detail.isAdding}
              onAddToCart={detail.addToCart}
              onBuyNow={detail.buyNow}
            />
          </div>
        </section>
      </div>

      <section
        id="danh-gia"
        aria-label="Chi tiết sản phẩm"
        className="grid scroll-mt-24 items-start gap-8 lg:grid-cols-12"
      >
        <div className="border-outline-variant bg-surface-lowest min-w-0 rounded-lg border p-4 sm:p-6 lg:col-span-8">
          <ProductInfoTabs product={product} />
        </div>
        <div className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-4">
          <RatingSummary rating={product.rating} />
          <ProductCommitments specs={product.specs} />
        </div>
      </section>

      <SimilarProducts slug={product.slug} categorySlug={product.categoryPath.at(-1)?.slug} />
    </div>
  );
}
