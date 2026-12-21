import { FlameIcon } from "lucide-react";
import { SectionHeading } from "@/components/common/section-heading";
import { ProductGrid } from "@/components/product/product-grid";
import type { HomeData } from "@/types";
import { FlashSaleCountdown } from "./flash-sale-countdown";

type FlashSaleSectionProps = { sale: HomeData["flashSale"]; isLoading: boolean; onEnd: () => void };

export function FlashSaleSection({ sale, isLoading, onEnd }: FlashSaleSectionProps) {
  if (!sale && !isLoading) return null;

  return (
    <section
      id="flash-sale"
      className="flex scroll-mt-24 flex-col gap-6 rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6"
    >
      <SectionHeading
        title={sale?.name ?? "Flash Sale"}
        icon={FlameIcon}
        href="#tat-ca-san-pham"
        linkLabel="Xem tất cả sản phẩm"
        extra={sale && <FlashSaleCountdown endsAt={sale.endsAt} onEnd={onEnd} />}
      />
      <ProductGrid products={sale?.products} isLoading={isLoading} skeletonCount={5} columns={5} buttonStyle="solid" />
    </section>
  );
}
