"use client";

import { BanknoteIcon, ChevronLeftIcon, ChevronRightIcon, PackageIcon, SearchIcon, TruckIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { OrderFilter, OrderList } from "@/types";
import { formatPrice } from "@/utils/format";
import { useOrders } from "../_hooks/use-orders";
import { CancelOrderDialog } from "./cancel-order-dialog";
import { OrderCard } from "./order-card";
import { OrderDetailDialog } from "./order-detail-dialog";

const FILTERS: { value: OrderFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "processing", label: "Đang xử lý" },
  { value: "shipping", label: "Đang giao" },
  { value: "completed", label: "Hoàn thành" },
  { value: "cancelled", label: "Đã hủy / trả" },
];

export function OrdersView() {
  const orders = useOrders();
  const { data } = orders;

  return (
    <>
      <h1 className="sr-only">Đơn hàng của tôi</h1>
      <OrderStats data={data} />

      <div className="flex flex-col lg:flex-row gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-4">
        <div className="relative flex items-center flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 size-5 text-on-surface-variant" aria-hidden />
          <Input
            type="search"
            aria-label="Tìm đơn hàng"
            placeholder="Tìm theo mã đơn hoặc tên sản phẩm"
            value={orders.keyword}
            onChange={(e) => orders.changeKeyword(e.target.value)}
            className="h-11 pl-10"
          />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
          {FILTERS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={orders.status === value}
              onClick={() => orders.changeStatus(value)}
              className={cn(
                "min-h-9 cursor-pointer rounded-full px-3.5 typo-label-md tabular-nums transition-colors",
                orders.status === value
                  ? "bg-primary text-on-primary"
                  : "bg-surface-low text-on-surface hover:bg-surface-container",
              )}
            >
              {label} ({data?.counts[value] ?? 0})
            </button>
          ))}
        </div>
      </div>

      {orders.isLoading && (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-56 rounded-lg" />
          <Skeleton className="h-56 rounded-lg" />
        </div>
      )}

      {orders.isError && (
        <div className="flex flex-col items-center gap-3 py-12 text-sm text-on-surface-variant">
          Không tải được đơn hàng
          <Button variant="outline" onClick={orders.retry}>
            Thử lại
          </Button>
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest py-16 text-center">
          <PackageIcon className="size-10 text-on-surface-variant" aria-hidden />
          <p className="typo-title-md">
            {data.counts.all === 0 ? "Bạn chưa có đơn hàng nào" : "Không có đơn hàng phù hợp"}
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <ul className={cn("flex flex-col gap-4 transition-opacity", orders.isFetching && "opacity-60")}>
          {data.items.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onView={() => orders.view(order.id)}
              onCancel={() => orders.askCancel(order)}
              onReorder={() => orders.reorder(order.id)}
              isReordering={orders.isReordering}
            />
          ))}
        </ul>
      )}

      {data && data.pagination.totalPages > 1 && (
        <nav aria-label="Phân trang" className="flex items-center justify-center gap-3">
          <Button
            variant="outline"
            className="size-11"
            aria-label="Trang trước"
            disabled={data.pagination.page <= 1 || orders.isFetching}
            onClick={() => orders.changePage(data.pagination.page - 1)}
          >
            <ChevronLeftIcon aria-hidden />
          </Button>
          <span className="text-sm tabular-nums">
            Trang {data.pagination.page} / {data.pagination.totalPages}
          </span>
          <Button
            variant="outline"
            className="size-11"
            aria-label="Trang sau"
            disabled={data.pagination.page >= data.pagination.totalPages || orders.isFetching}
            onClick={() => orders.changePage(data.pagination.page + 1)}
          >
            <ChevronRightIcon aria-hidden />
          </Button>
        </nav>
      )}

      <OrderDetailDialog orderId={orders.viewingId} onClose={orders.closeDetail} />
      <CancelOrderDialog
        order={orders.cancelling}
        isLoading={orders.isCancelling}
        onClose={orders.closeCancel}
        onConfirm={orders.confirmCancel}
      />
    </>
  );
}

function OrderStats({ data }: { data?: OrderList }) {
  const stats = [
    {
      label: "Tổng đơn hàng",
      value: data && `${data.counts.all} đơn`,
      icon: PackageIcon,
      className: "bg-surface-high text-primary",
    },
    {
      label: "Đang giao",
      value: data && `${data.counts.shipping} đơn`,
      icon: TruckIcon,
      className: "bg-secondary-container text-on-secondary-container",
    },
    {
      label: "Đã chi tiêu (đơn hoàn thành)",
      value: data && formatPrice(data.totalSpent),
      icon: BanknoteIcon,
      className: "bg-success-container text-success",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-4 md:grid-cols-3">
      {stats.map(({ label, value, icon: Icon, className }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-4 last:col-span-2 md:last:col-span-1"
        >
          <Icon className={cn("size-10 shrink-0 rounded-sm p-2.5", className)} aria-hidden />
          <div className="flex min-w-0 flex-col">
            <dt className="text-xs text-on-surface-variant">{label}</dt>
            <dd className="typo-title-lg text-on-surface tabular-nums">{value ?? "–"}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
