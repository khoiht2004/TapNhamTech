"use client";

import { RefreshCwIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHomeData } from "../_hooks/use-home-data";
import { BrandMarquee } from "./brand-marquee";
import { CategoryShowcase } from "./category-showcase";
import { FlashSaleSection } from "./flash-sale-section";
import { HeroSection } from "./hero-section";
import { ProductCatalogSection } from "./product-catalog-section";

export function HomeView() {
  const home = useHomeData();

  if (home.isError) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <p className="typo-title-md">Không tải được dữ liệu cửa hàng</p>
        <p className="text-sm text-on-surface-variant">Kiểm tra kết nối mạng hoặc thử lại sau ít phút.</p>
        <Button variant="outline" onClick={home.retry}>
          <RefreshCwIcon aria-hidden />
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <>
      <HeroSection
        categories={home.categories}
        isLoading={home.isCategoriesLoading}
      />

      {/* Flash sale: tự ẩn khi không có đợt nào đang chạy */}
      <FlashSaleSection sale={home.flashSale} isLoading={home.isHomeLoading} onEnd={home.retry} />

      {/* Brand Slide */}
      <BrandMarquee />

      {/* Phân loại */}
      <CategoryShowcase sections={home.sections} />

      {/* Tổng sản phẩm */}
      <ProductCatalogSection categories={home.categories} />
    </>
  );
}
