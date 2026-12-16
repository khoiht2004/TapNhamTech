import { FlameIcon } from "lucide-react";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import type { ProductCard } from "@/types";
import { FlashSaleCountdown } from "./flash-sale-countdown";

type FlashSaleSectionProps = { products: ProductCard[]; isLoading: boolean };

export function FlashSaleSection({ products, isLoading }: FlashSaleSectionProps) {
  return (
    <section
      id="flash-sale"
      className="flex scroll-mt-24 flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6"
    >
      <SectionHeading
        title="Flash Sale giờ vàng"
        icon={FlameIcon}
        href="#tat-ca-san-pham"
        linkLabel="Xem tất cả ưu đãi"
        extra={<FlashSaleCountdown />}
      />
      <ProductGrid products={products} isLoading={isLoading} skeletonCount={10} columns={5} buttonStyle="solid" />
    </section>
  );
}
