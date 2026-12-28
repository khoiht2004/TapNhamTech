"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CopyIcon,
  ExternalLinkIcon,
  Loader2Icon,
  PencilIcon,
  ScanSearchIcon,
  SearchIcon,
  StoreIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { AdminPage } from "@/components/admin/admin-page";
import { Panel } from "@/components/admin/panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { ProductThumb } from "@/components/common/product-thumb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PRODUCT_STATUS } from "@/config/admin-status";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import { useQuickLookupProductsQuery } from "@/services/admin-product.service";
import { formatPrice } from "@/utils/format";

/** Tra cứu nhanh cho nhân viên cửa hàng theo tên, SKU, ID hoặc mã đường dẫn */
export function QuickLookupView() {
  const [input, setInput] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const trimmed = input.trim();
    const timer = setTimeout(() => setQuery(trimmed), 250);
    return () => clearTimeout(timer);
  }, [input]);

  const {
    data: items,
    isFetching,
    isError,
    refetch,
  } = useQuickLookupProductsQuery(query, {
    skip: query.length === 0,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(input.trim());
  };

  const copyText = (label: string, value: string) => {
    void navigator.clipboard.writeText(value);
    toast.success(`Đã sao chép ${label}: ${value}`);
  };

  return (
    <AdminPage title="Tra cứu nhanh sản phẩm">
      <Panel
        title="Quét mã hoặc nhập từ khóa"
        description="Tìm nhanh theo tên sản phẩm, tên phiên bản, mã SKU, ID sản phẩm hoặc slug"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex flex-1 items-center">
            <SearchIcon
              className="text-on-surface-variant pointer-events-none absolute left-3 size-5"
              aria-hidden
            />
            <Input
              type="search"
              autoFocus
              aria-label="Tra cứu sản phẩm"
              placeholder="Nhập tên, mã SKU (vd: IP16-256-BLK), ID hoặc slug..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="h-12 pr-10 pl-10 text-base"
            />
            {input && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Xóa từ khóa"
                onClick={() => {
                  setInput("");
                  setQuery("");
                }}
                className="text-on-surface-variant absolute right-2"
              >
                <XIcon className="size-4" aria-hidden />
              </Button>
            )}
          </div>
          <Button type="submit" className="h-12 px-6" disabled={!input.trim() || isFetching}>
            {isFetching ? (
              <Loader2Icon className="size-4 animate-spin" aria-hidden />
            ) : (
              <ScanSearchIcon aria-hidden />
            )}
            Tra cứu
          </Button>
        </form>
      </Panel>

      {!query && (
        <div className="border-outline-variant bg-surface-lowest text-on-surface-variant flex flex-col items-center gap-2 rounded-lg border border-dashed py-16 text-center">
          <ScanSearchIcon className="text-primary/60 size-10" aria-hidden />
          <p className="typo-title-md text-on-surface">Sẵn sàng tra cứu tại quầy</p>
          <p className="max-w-md text-sm">
            Gõ tên máy, mã SKU hoặc dán ID để kiểm tra giá bán và tồn kho thực tế ở từng chi nhánh
            ngay lập tức.
          </p>
        </div>
      )}

      {query && isError && (
        <div className="border-outline-variant bg-surface-lowest text-on-surface-variant flex flex-col items-center gap-3 rounded-lg border py-12 text-sm">
          Không tra cứu được dữ liệu
          <Button variant="outline" onClick={refetch}>
            Thử lại
          </Button>
        </div>
      )}

      {query && !isFetching && !isError && items && items.length === 0 && (
        <div className="border-outline-variant bg-surface-lowest flex flex-col items-center gap-2 rounded-lg border py-14 text-center">
          <p className="typo-title-md">
            Không tìm thấy sản phẩm nào khớp với &ldquo;{query}&rdquo;
          </p>
          <p className="text-on-surface-variant text-sm">
            Thử kiểm tra lại mã SKU, ID hoặc nhập tên ngắn hơn.
          </p>
        </div>
      )}

      {query && items && items.length > 0 && (
        <Panel title={`Kết quả (${items.length})`} flush>
          <ul
            className={cn(
              "divide-outline-variant divide-y transition-opacity",
              isFetching && "opacity-60",
            )}
          >
            {items.map((item) => (
              <li
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <ProductThumb url={item.product.thumbnailUrl} />
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="typo-title-sm text-on-surface">{item.product.name}</span>
                      <StatusBadge status={PRODUCT_STATUS[item.product.status]} />
                      {!item.isActive && (
                        <span className="bg-surface-container text-on-surface-variant rounded-sm px-2 py-0.5 text-xs">
                          Phiên bản ngừng bán
                        </span>
                      )}
                    </div>
                    <p className="text-on-surface-variant text-sm">
                      Phiên bản:{" "}
                      <strong className="text-on-surface font-medium">{item.name}</strong> ·{" "}
                      {item.product.category}
                      {item.product.brand && ` · ${item.product.brand}`}
                    </p>
                    <div className="text-on-surface-variant flex flex-wrap items-center gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => copyText("SKU", item.sku)}
                        className="bg-surface-low hover:bg-surface-container inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-mono"
                        title="Bấm để sao chép SKU"
                      >
                        SKU: {item.sku}
                        <CopyIcon className="size-3" aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyText("ID", item.id)}
                        className="bg-surface-low hover:bg-surface-container inline-flex cursor-pointer items-center gap-1 rounded px-2 py-0.5 font-mono"
                        title="Bấm để sao chép ID phiên bản"
                      >
                        ID: {item.id}
                        <CopyIcon className="size-3" aria-hidden />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:items-end">
                  <div className="flex items-baseline gap-2 tabular-nums">
                    <span className="typo-title-md text-primary">
                      {formatPrice(item.sellingPrice)}
                    </span>
                    {item.salePrice !== null && (
                      <span className="text-on-surface-variant text-xs line-through">
                        {formatPrice(item.price)}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 sm:justify-end">
                    {item.inventories.map((inv) => (
                      <span
                        key={inv.storeId}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium tabular-nums",
                          inv.stock > 0
                            ? "bg-success-container text-success"
                            : "bg-destructive/10 text-destructive",
                        )}
                      >
                        <StoreIcon className="size-3" aria-hidden />
                        {inv.storeName}: {inv.stock}
                      </span>
                    ))}
                    <span className="bg-surface-low text-on-surface-variant inline-flex items-center rounded-full px-2.5 py-0.5 text-xs tabular-nums">
                      Khả dụng: {item.stock}
                    </span>
                  </div>

                  <div className="flex gap-1">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={routes.adminProduct(item.product.id)}>
                        <PencilIcon className="size-3.5" aria-hidden />
                        Sửa
                      </Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link href={routes.product(item.product.slug)} target="_blank">
                        <ExternalLinkIcon className="size-3.5" aria-hidden />
                        Xem web
                      </Link>
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </AdminPage>
  );
}
  