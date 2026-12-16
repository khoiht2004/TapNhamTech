"use client";

import { ChevronDownIcon, Loader2Icon } from "lucide-react";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { CategoryNode } from "@/types";
import { ALL_TAB, useProductCatalog } from "../_hooks/use-product-catalog";
import { ProductPage } from "./product-page";

type ProductCatalogSectionProps = { categories: CategoryNode[] };

export function ProductCatalogSection({ categories }: ProductCatalogSectionProps) {
  const { activeTab, changeTab, pages, total, hasMore, loadMore, isFetching } = useProductCatalog();
  const activeLabel = categories.find((c) => c.slug === activeTab)?.name ?? "Tất cả sản phẩm";

  return (
    <section id="tat-ca-san-pham" className="flex scroll-mt-24 flex-col gap-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PageBreadcrumb items={[{ label: activeLabel }]} />
          <p className="text-sm text-on-surface-variant">
            <span className="typo-title-sm text-on-surface tabular-nums">{total}</span> sản phẩm
          </p>
        </div>
        <Tabs value={activeTab} onValueChange={changeTab}>
          <TabsList className="h-auto w-full group-data-horizontal/tabs:h-auto flex-wrap justify-start gap-2 bg-transparent p-0">
            {[{ slug: ALL_TAB, name: "Tất cả" }, ...categories].map((tab) => (
              <TabsTrigger
                key={tab.slug}
                value={tab.slug}
                className="h-9 flex-none rounded-lg border border-outline-variant bg-surface-lowest px-4 typo-label-lg data-active:border-primary data-active:bg-primary data-active:text-on-primary"
              >
                {tab.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div className="flex flex-col gap-4">
        {pages.map((page) => (
          <ProductPage key={`${activeTab}-${page}`} tab={activeTab} page={page} />
        ))}
      </div>

      {hasMore && (
        <Button variant="outline" className="mx-auto h-11 px-8" onClick={loadMore} disabled={isFetching}>
          {isFetching ? <Loader2Icon className="animate-spin" /> : <ChevronDownIcon aria-hidden />}
          Xem thêm sản phẩm
        </Button>
      )}
    </section>
  );
}
