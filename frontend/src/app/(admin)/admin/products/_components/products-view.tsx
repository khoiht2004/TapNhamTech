"use client";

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
import { Button } from "@/components/ui/button";
import { PRODUCT_STATUS } from "@/config/admin-status";
import { routes } from "@/config/routes";
import type { AdminProduct } from "@/types";
import { formatPrice } from "@/utils/format";
import { useAdminProducts, type ProductFilter } from "../_hooks/use-admin-products";
import { useCategories } from "../_hooks/use-categories";
import { BrandPanel } from "./brand-panel";
import { CategoryPanel } from "./category-panel";

const FILTERS: { value: ProductFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "ACTIVE", label: "Đang bán" },
  { value: "DRAFT", label: "Bản nháp" },
  { value: "HIDDEN", label: "Đang ẩn" },
  { value: "lowStock", label: "Sắp hết hàng" },
  { value: "outOfStock", label: "Hết hàng" },
];

export function ProductsView() {
  const products = useAdminProducts();
  const categories = useCategories();
  const { list, data } = products;

  const columns: Column<AdminProduct>[] = [
    {
      header: "Sản phẩm",
      cell: (p) => (
        <Link
          href={routes.adminProduct(p.id)}
          className="group flex min-w-52 items-center gap-3 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <ProductThumb url={p.thumbnailUrl} />
          <span className="flex min-w-0 flex-col">
            <span className="line-clamp-2 typo-title-sm whitespace-normal text-on-surface group-hover:text-primary">
              {p.name}
            </span>
            <span className="text-xs whitespace-normal text-on-surface-variant">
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
            <span className="block text-xs text-on-surface-variant">đến {formatPrice(p.maxPrice)}</span>
          )}
        </span>
      ),
    },
    {
      header: "Tồn kho",
      cell: (p) => (
        <span className="flex flex-col tabular-nums">
          {p.stock}
          {(p.hasLowStock || p.stock === 0) && (
            <span className="flex items-center gap-1 text-xs text-destructive">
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
            <Link href={routes.adminProduct(p.id)} aria-label={`Sửa ${p.name}`} title="Sửa">
              <PencilIcon aria-hidden />
            </Link>
          </Button>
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
        </div>
      ),
    },
  ];

  return (
    <AdminPage
      title="Sản phẩm & Danh mục"
      actions={
        <Button className="h-11 px-4" asChild>
          <Link href={routes.adminProductNew}>
            <PlusIcon aria-hidden />
            Thêm sản phẩm
          </Link>
        </Button>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <CategoryPanel state={categories} selected={products.category} onSelect={products.changeCategory} />
          <BrandPanel />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel
            title="Danh sách sản phẩm"
            description={data && `${data.pagination.total} sản phẩm`}
            flush
            actions={
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
                <SearchInput
                  label="Tìm sản phẩm"
                  placeholder="Tên hoặc SKU"
                  value={list.keyword}
                  onChange={list.changeKeyword}
                  className="sm:w-64"
                />
                <SelectFilter
                  label="Lọc sản phẩm"
                  value={products.filter}
                  options={FILTERS}
                  onChange={products.changeFilter}
                  className="sm:w-40"
                />
              </div>
            }
          >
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
            <Pagination pagination={data.pagination} isFetching={products.isFetching} onChange={list.changePage} />
          )}
        </div>
      </div>
    </AdminPage>
  );
}
