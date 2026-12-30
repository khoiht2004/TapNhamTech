"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EyeIcon, EyeOffIcon, PencilIcon, PlusIcon, TriangleAlertIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { ProductThumb } from "@/components/common/product-thumb";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { SelectFilter } from "@/components/common/select-filter";
import { useCan } from "@/hooks/use-can";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PRODUCT_STATUS } from "@/config/admin-status";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { AdminProduct } from "@/types";
import { formatPrice } from "@/utils/format";
import { useGetAdminBrandsQuery } from "@/services/admin-product.service";
import { useAdminProducts, type ProductFilter } from "../_hooks/use-admin-products";
import { useCategories } from "../_hooks/use-categories";
import { BrandPanel } from "./brand-panel";
import { CategoryPanel } from "./category-panel";

const FILTERS: { value: ProductFilter; label: string }[] = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "ACTIVE", label: "Đang bán" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "HIDDEN", label: "Đang ẩn" },
  { value: "lowStock", label: "Sắp hết hàng" },
  { value: "outOfStock", label: "Hết hàng" },
];

type Tab = "products" | "taxonomy";

export function ProductsView() {
  const products = useAdminProducts();
  const categories = useCategories();
  const { list, data } = products;
  const { can } = useCan();
  const canEdit = can("product.edit");
  // Chỉ có quyền danh mục (không xem sản phẩm): chỉ còn tab Danh mục & Thương hiệu
  const canViewProducts = can("product.view");
  const [pickedTab, setTab] = useState<Tab>("products");
  const tab: Tab = canViewProducts ? pickedTab : "taxonomy";

  /** Danh mục con thụt vào dưới nhóm cha để chọn nhanh trong 1 ô */
  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "Tất cả danh mục" },
      ...categories.tree.flatMap((root) => [
        { value: root.id, label: root.name },
        ...root.children.map((c) => ({ value: c.id, label: c.name, indent: true })),
      ]),
    ],
    [categories.tree],
  );
  const { data: brands } = useGetAdminBrandsQuery();
  const brandOptions = useMemo(
    () => [
      { value: "all", label: "Tất cả thương hiệu" },
      ...[...(brands ?? [])]
        .sort((a, b) => a.name.localeCompare(b.name, "vi"))
        .map((b) => ({ value: b.id, label: b.name })),
    ],
    [brands],
  );

  const columns: Column<AdminProduct>[] = [
    {
      header: "Sản phẩm",
      cell: (p) => (
        <Link
          href={routes.adminProduct(p.id)}
          className="group focus-visible:ring-ring/50 flex min-w-52 items-center gap-3 rounded-sm outline-none focus-visible:ring-3"
        >
          <ProductThumb url={p.thumbnailUrl} />
          <span className="flex min-w-0 flex-col">
            <span className="typo-title-sm text-on-surface group-hover:text-primary line-clamp-2 whitespace-normal">
              {p.name}
            </span>
            <span className="text-on-surface-variant text-xs whitespace-normal">
              {p.category} · <span className="font-mono">{p.sku}</span>
              {p.variantCount > 1 && ` +${p.variantCount - 1} phiên bản`}
            </span>
          </span>
        </Link>
      ),
    },
    {
      header: "Giá bán",
      cell: (p) => (
        <span className="tabular-nums">
          {formatPrice(p.minPrice)}
          {p.maxPrice > p.minPrice && (
            <span className="text-on-surface-variant block text-xs">
              đến {formatPrice(p.maxPrice)}
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Tồn kho",
      cell: (p) => (
        <span className="flex min-w-48 flex-col gap-1 tabular-nums">
          <span className="typo-title-sm text-on-surface">{p.stock}</span>
          {p.storeStocks && p.storeStocks.length > 0 && (
            <span className="flex gap-1">
              {p.storeStocks.map((s) => (
                <span
                  key={s.storeId}
                  title={s.storeName}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-xs whitespace-nowrap",
                    s.stock === 0
                      ? "border-destructive/30 bg-destructive/5 text-destructive"
                      : "border-outline-variant bg-surface-low text-on-surface-variant",
                  )}
                >
                  <span className="truncate">
                    {s.storeName.replace(/^Cửa hàng\s+(TNT\s+)?/i, "")}
                  </span>
                  <span className="font-medium">{s.stock === 0 ? "Hết" : s.stock}</span>
                </span>
              ))}
            </span>
          )}
          {(p.hasLowStock || p.stock === 0) && (
            <span className="text-destructive flex items-center gap-1 text-xs">
              <TriangleAlertIcon className="size-3.5" aria-hidden />
              {p.stock === 0 ? "Hết hàng" : p.variantCount > 1 ? "Có bản sắp hết" : "Sắp hết"}
            </span>
          )}
        </span>
      ),
    },
    { header: "Trạng thái", cell: (p) => <StatusBadge status={PRODUCT_STATUS[p.status]} /> },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <Button variant="ghost" className="size-11" asChild>
            <Link
              href={routes.adminProduct(p.id)}
              aria-label={`${canEdit ? "Sửa" : "Xem"} ${p.name}`}
              title={canEdit ? "Sửa" : "Xem"}
            >
              <PencilIcon aria-hidden />
            </Link>
          </Button>
          {canEdit && (
            <Button
              variant="ghost"
              className="size-11"
              aria-label={`${p.status === "ACTIVE" ? "Ẩn" : "Mở bán"} ${p.name}`}
              title={p.status === "ACTIVE" ? "Ẩn khỏi trang bán hàng" : "Mở bán"}
              disabled={products.isUpdating}
              onClick={() => products.toggleVisible(p)}
            >
              {p.status === "ACTIVE" ? <EyeIcon aria-hidden /> : <EyeOffIcon aria-hidden />}
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <AdminPage
      title="Sản phẩm & Danh mục"
      actions={
        canEdit && (
          <Button className="h-11 px-4" asChild>
            <Link href={routes.adminProductNew}>
              <PlusIcon aria-hidden />
              Thêm sản phẩm
            </Link>
          </Button>
        )
      }
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)} className="gap-5">
        <TabsList
          variant="line"
          className="border-outline-variant h-auto w-full scrollbar-none justify-start overflow-x-auto overflow-y-hidden border-b"
        >
          {canViewProducts && (
            <TabsTrigger value="products" className="h-11 flex-none px-2.5 sm:px-4">
              Sản phẩm
              {data && <span className="text-on-surface-variant">({data.pagination.total})</span>}
            </TabsTrigger>
          )}
          <TabsTrigger value="taxonomy" className="h-11 flex-none px-2.5 sm:px-4">
            Danh mục & Thương hiệu
          </TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-[minmax(0,1fr)_13rem_13rem_11rem]">
            <SearchInput
              label="Tìm sản phẩm"
              placeholder="Tìm theo tên hoặc SKU"
              value={list.keyword}
              onChange={list.changeKeyword}
              className="sm:col-span-3 lg:col-span-1"
            />
            <SelectFilter
              label="Lọc theo danh mục"
              value={products.category}
              options={categoryOptions}
              onChange={products.changeCategory}
            />
            <SelectFilter
              label="Lọc theo thương hiệu"
              value={products.brand}
              options={brandOptions}
              onChange={products.changeBrand}
            />
            <SelectFilter
              label="Lọc theo trạng thái"
              value={products.filter}
              options={FILTERS}
              onChange={products.changeFilter}
            />
          </div>

          <Panel title={`Danh sách sản phẩm`} flush>
            <DataTable
              caption="Danh sách sản phẩm"
              columns={columns}
              rows={data?.items}
              isFetching={products.isFetching}
              isError={products.isError}
              onRetry={products.retry}
              emptyText="Không có sản phẩm phù hợp"
            />
          </Panel>
          {data && (
            <Pagination
              pagination={data.pagination}
              isFetching={products.isFetching}
              onChange={list.changePage}
            />
          )}
        </TabsContent>

        <TabsContent value="taxonomy" className="grid items-start gap-6 xl:grid-cols-2">
          <CategoryPanel
            state={categories}
            selected={products.category}
            onSelect={(id) => {
              products.changeCategory(id);
              setTab("products");
            }}
          />
          <BrandPanel />
        </TabsContent>
      </Tabs>
    </AdminPage>
  );
}
