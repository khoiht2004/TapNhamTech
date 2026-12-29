"use client";

import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { FilterPills } from "@/components/common/filter-pills";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { SelectFilter } from "@/components/common/select-filter";
import {
  ORDER_STATUS,
  PAYMENT_SHORT_LABEL,
  PAYMENT_STATUS_COLOR,
  PAYMENT_STATUS_LABEL,
} from "@/config/order-status";
import { cn } from "@/lib/utils";
import type { AdminOrder, OrderStatsPeriod, OrderStatus } from "@/types";
import { formatTime, formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { summarizeItems } from "@/utils/order";
import { useAdminOrders } from "../_hooks/use-admin-orders";
import { useOrderStatus } from "../_hooks/use-order-status";
import { CloseOrderDialog } from "./close-order-dialog";
import { ConfirmOrderDialog } from "./confirm-order-dialog";
import { OrderDetailSheet } from "./order-detail-sheet";
import { OrderStatsSection } from "./order-stats";
import { OrderStatusSelect } from "./order-status-select";

const PERIODS: { value: OrderStatsPeriod; label: string }[] = [
  { value: "day", label: "Theo ngày" },
  { value: "month", label: "Theo tháng" },
  { value: "year", label: "Theo năm" },
];

const STATUS_OPTIONS: { value: OrderStatus | "all"; label: string; dotClassName?: string }[] = [
  { value: "all", label: "Tất cả trạng thái" },
  ...Object.entries(ORDER_STATUS).map(([value, { label, solid }]) => ({
    value: value as OrderStatus,
    label,
    dotClassName: solid,
  })),
];

export function OrdersView() {
  const orders = useAdminOrders();
  const status = useOrderStatus();
  const { list, data } = orders;

  const columns: Column<AdminOrder>[] = [
    {
      header: "Mã đơn",
      cell: (o) => (
        <button
          type="button"
          onClick={() => orders.view(o.id)}
          className="group focus-visible:ring-ring/50 flex min-h-11 cursor-pointer flex-col justify-center rounded-sm text-left outline-none focus-visible:ring-3"
        >
          <span className="text-primary font-mono text-[13px] underline-offset-4 group-hover:underline">
            #{o.code}
          </span>
          <span className="text-on-surface-variant text-xs tabular-nums">
            {formatVN(o.createdAt)} {formatTime(o.createdAt)}
          </span>
        </button>
      ),
    },
    {
      header: "Khách hàng",
      cell: (o) => (
        <div className="flex flex-col">
          <span className="typo-title-sm">{o.recipientName}</span>
          <span className="text-on-surface-variant text-xs tabular-nums">{o.phone}</span>
        </div>
      ),
    },
    {
      header: "Sản phẩm chính",
      cell: (o) => (
        <span className="line-clamp-2 max-w-64 min-w-44 whitespace-normal">
          {summarizeItems(o.items)}
        </span>
      ),
    },
    {
      header: "Tổng tiền",
      cell: (o) => <span className="typo-title-sm tabular-nums">{formatPrice(o.total)}</span>,
    },
    {
      header: "Thanh toán",
      cell: (o) =>
        o.payment && (
          <div className="flex flex-col">
            <span>{PAYMENT_SHORT_LABEL[o.payment.method]}</span>
            <span className={cn("text-xs", PAYMENT_STATUS_COLOR[o.payment.status])}>
              {PAYMENT_STATUS_LABEL[o.payment.status]}
            </span>
          </div>
        ),
    },
    {
      header: "Trạng thái đơn",
      cell: (o) => (
        <OrderStatusSelect
          order={o}
          disabled={status.isUpdating}
          onChange={(next) => status.changeStatus(o, next)}
        />
      ),
    },
  ];

  return (
    <AdminPage
      title="Đơn hàng & Thống kê"
      actions={
        <FilterPills
          label="Kỳ thống kê"
          value={orders.period}
          options={PERIODS}
          onChange={orders.setPeriod}
        />
      }
    >
      <OrderStatsSection stats={orders.stats} period={orders.period} />

      <Panel
        title="Danh sách đơn đặt hàng"
        description={data && `${data.pagination.total} đơn`}
        flush
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SearchInput
              label="Tìm đơn hàng"
              placeholder="Mã đơn, tên, SĐT, email"
              value={list.keyword}
              onChange={list.changeKeyword}
              className="sm:w-64"
            />
            <SelectFilter
              label="Lọc theo trạng thái"
              value={list.filter}
              options={STATUS_OPTIONS}
              onChange={list.changeFilter}
              className="sm:w-44"
            />
          </div>
        }
      >
        <DataTable
          caption="Danh sách đơn đặt hàng"
          columns={columns}
          rows={data?.items}
          isFetching={orders.isFetching}
          isError={orders.isError}
          onRetry={orders.retry}
          emptyText="Không có đơn hàng phù hợp"
        />
      </Panel>

      {data && (
        <Pagination
          pagination={data.pagination}
          isFetching={orders.isFetching}
          onChange={list.changePage}
        />
      )}

      <OrderDetailSheet
        orderId={orders.viewingId}
        onClose={orders.closeDetail}
        isUpdating={status.isUpdating}
        onChangeStatus={status.changeStatus}
      />
      <CloseOrderDialog
        key={status.closing?.id}
        order={status.closing}
        isLoading={status.isUpdating}
        onClose={status.cancelClosing}
        onConfirm={status.confirmClosing}
      />
      <ConfirmOrderDialog
        key={`confirm-${status.confirming?.id ?? "none"}`}
        order={status.confirming}
        isLoading={status.isUpdating}
        onClose={status.cancelConfirming}
        onConfirm={status.confirmOrder}
      />
    </AdminPage>
  );
}
