"use client";

import { ChevronDownIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToggle } from "@/hooks/use-toggle";
import { cn } from "@/lib/utils";
import type { ProductDetail } from "@/types";
import { useSanitizedHtml } from "../_hooks/use-sanitized-html";
import { ProductReviews } from "./product-reviews";

/** Số thông số hiện sẵn; còn lại mở bằng nút để trang không dài 4-5 màn hình */
const SPEC_PREVIEW = 10;

// after:hidden: gạch chân mặc định của shadcn thò ra ngoài 5px, làm TabsList bị cuộn dọc
const TRIGGER =
  "h-12 flex-none cursor-pointer rounded-none border-0 border-b-2 border-transparent px-4 typo-title-sm text-on-surface-variant data-active:border-primary data-active:text-primary data-active:shadow-none after:hidden";

export function ProductInfoTabs({ product }: { product: ProductDetail }) {
  const descriptionHtml = useSanitizedHtml(product.description);
  const [showAllSpecs, toggleSpecs] = useToggle(false);

  return (
    <Tabs defaultValue="specs" className="gap-0">
      <TabsList className="h-full w-full justify-start gap-1 overflow-x-auto scrollbar-none rounded-none border-b border-outline-variant bg-transparent p-0 group-data-horizontal/tabs:h-auto">
        <TabsTrigger value="specs" className={TRIGGER}>
          Thông số kỹ thuật
        </TabsTrigger>
        <TabsTrigger value="description" className={TRIGGER}>
          Mô tả sản phẩm
        </TabsTrigger>
        <TabsTrigger value="reviews" className={TRIGGER}>
          Đánh giá ({product.rating.count})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="specs" className="pt-5">
        {product.specs.length > 0 ? (
          <div className="flex flex-col gap-3">
            <dl className="overflow-hidden rounded-lg border border-outline-variant">
              {(showAllSpecs ? product.specs : product.specs.slice(0, SPEC_PREVIEW)).map((spec, i) => (
                <div
                  key={`${spec.label}-${i}`}
                  className="grid grid-cols-1 gap-1 px-4 py-3 odd:bg-surface-low sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-4"
                >
                  <dt className="typo-label-lg text-on-surface-variant">{spec.label}</dt>
                  <dd className="text-sm whitespace-pre-line text-on-surface">{spec.value}</dd>
                </div>
              ))}
            </dl>
            {product.specs.length > SPEC_PREVIEW && (
              <Button variant="outline" className="h-11 self-center px-6" onClick={toggleSpecs} aria-expanded={showAllSpecs}>
                <ChevronDownIcon className={cn("transition-transform", showAllSpecs && "rotate-180")} aria-hidden />
                {showAllSpecs ? "Thu gọn" : `Xem đủ ${product.specs.length} thông số`}
              </Button>
            )}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-on-surface-variant">Chưa có thông số kỹ thuật.</p>
        )}
      </TabsContent>

      <TabsContent value="description" className="pt-5">
        {descriptionHtml ? (
          <div
            className="flex max-w-prose flex-col gap-3 text-[15px] leading-relaxed text-pretty text-on-surface [&_h2]:mt-3 [&_h2]:typo-title-lg [&_h3]:mt-3 [&_h3]:typo-title-md [&_img]:rounded-lg [&_li]:ml-5 [&_li]:list-disc [&_strong]:font-semibold [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5"
            // Đã lọc qua DOMPurify trong useSanitizedHtml
            dangerouslySetInnerHTML={{ __html: descriptionHtml }}
          />
        ) : (
          <p className="py-8 text-center text-sm text-on-surface-variant">Chưa có mô tả sản phẩm.</p>
        )}
      </TabsContent>

      <TabsContent value="reviews" className="pt-5">
        <ProductReviews slug={product.slug} total={product.rating.count} />
      </TabsContent>
    </Tabs>
  );
}
