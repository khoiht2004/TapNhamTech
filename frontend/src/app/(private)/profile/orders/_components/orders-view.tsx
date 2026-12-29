"use client";

import { BanknoteIcon, PackageIcon, SearchIcon, TruckIcon } from "lucide-react";
import { Pagination } from "@/components/common/pagination";
import { SelectFilter } from "@/components/common/select-filter";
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
  const statusOptions = FILTERS.map(({ value, label }) => ({
    value,
    label: `${label} (${data?.counts[value] ?? 0})`,
  }));

  return (
    <>
      <h1 className="sr-only">Đơn hàng của tôi</h1>
      <OrderStats data={data} />

      <div className="border-outline-variant bg-surface-lowest flex flex-col gap-3 rounded-lg border p-4 sm:flex-row">
        <div className="relative flex flex-1 items-center">
          <SearchIcon
            className="text-on-surface-variant pointer-events-none absolute left-3 size-5"
            aria-hidden
          />
          <Input
            type="search"
            aria-label="Tìm đơn hàng"
            placeholder="Tìm theo mã đơn hoặc tên sản phẩm"
            value={orders.keyword}
            onChange={(e) => orders.changeKeyword(e.target.value)}
            className="h-11 pl-10"
          />
        </div>
        <SelectFilter
          label="Lọc theo trạng thái"
          value={orders.status}
          options={statusOptions}
          onChange={orders.changeStatus}
          className="shrink-0 tabular-nums sm:w-52"
        />
      </div>

      {orders.isLoading && (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-56 rounded-lg" />
          <Skeleton className="h-56 rounded-lg" />
        </div>
      )}

      {orders.isError && (
        <div className="text-on-surface-variant flex flex-col items-center gap-3 py-12 text-sm">
          Không tải được đơn hàng
          <Button variant="outline" onClick={orders.retry}>
            Thử lại
          </Button>
        </div>
      )}

      {data && data.items.length === 0 && (
        <div className="border-outline-variant bg-surface-lowest flex flex-col items-center gap-2 rounded-lg border py-16 text-center">
          <PackageIcon className="text-on-surface-variant size-10" aria-hidden />
          <p className="typo-title-md">
            {data.counts.all === 0 ? "Bạn chưa có đơn hàng nào" : "Không có đơn hàng phù hợp"}
          </p>
        </div>
      )}

      {data && data.items.length > 0 && (
        <ul
          className={cn(
            "flex flex-col gap-4 transition-opacity",
            orders.isFetching && "opacity-60",
          )}
        >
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

      {data && (
        <Pagination
          pagination={data.pagination}
          isFetching={orders.isFetching}
          onChange={orders.changePage}
        />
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
          className="border-outline-variant bg-surface-lowest flex items-center gap-3 rounded-lg border p-4 last:col-span-2 md:last:col-span-1"
        >
          <Icon className={cn("size-10 shrink-0 rounded-sm p-2.5", className)} aria-hidden />
          <div className="flex min-w-0 flex-col">
            <dt className="text-on-surface-variant text-xs">{label}</dt>
            <dd className="typo-title-lg text-on-surface tabular-nums">{value ?? "–"}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
