"use client";

import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { Pagination } from "@/components/common/pagination";
import { SelectFilter } from "@/components/common/select-filter";
import { STOCK_REASON } from "@/config/admin-status";
import { cn } from "@/lib/utils";
import type { AdminProductDetail, StockMovement } from "@/types";
import { formatDate, formatTime } from "@/utils/date";
import { useStockHistory } from "../_hooks/use-stock-history";

type StockHistoryPanelProps = { productId: string; variants: AdminProductDetail["variants"] };

const number = new Intl.NumberFormat("vi-VN", { signDisplay: "exceptZero" });

const columns: Column<StockMovement>[] = [
  {
    header: "Thời gian",
    cell: (m) => (
      <span className="flex flex-col tabular-nums">
        {formatDate(m.createdAt)}
        <span className="text-xs text-on-surface-variant">{formatTime(m.createdAt)}</span>
      </span>
    ),
  },
  {
    header: "Phiên bản",
    cell: (m) => (
      <span className="flex min-w-32 flex-col whitespace-normal">
        {m.variant.name}
        <span className="font-mono text-xs text-on-surface-variant">{m.variant.sku}</span>
      </span>
    ),
  },
  {
    header: "Thay đổi",
    className: "text-right",
    cell: (m) => (
      <span className={cn("font-semibold tabular-nums", m.change > 0 ? "text-success" : m.change < 0 && "text-destructive")}>
        {number.format(m.change)}
      </span>
    ),
  },
  { header: "Tồn sau", className: "text-right", cell: (m) => <span className="tabular-nums">{m.stockAfter}</span> },
  {
    header: "Lý do",
    cell: (m) => (
      <span className="flex min-w-40 flex-col whitespace-normal">
        {STOCK_REASON[m.reason]}
        {m.store && <span className="text-xs font-medium text-primary">{m.store.name}</span>}
        {m.order && <span className="font-mono text-xs text-on-surface-variant">Đơn {m.order.code}</span>}
        {m.note && <span className="text-xs text-on-surface-variant">{m.note}</span>}
      </span>
    ),
  },
  {
    header: "Người thao tác",
    cell: (m) => <span className="whitespace-normal">{m.actor ?? "Hệ thống"}</span>,
  },
];

/** Mọi lần tồn kho thay đổi của sản phẩm, mới nhất trước */
export function StockHistoryPanel({ productId, variants }: StockHistoryPanelProps) {
  const history = useStockHistory(productId);
  const options = [
    { value: "all", label: "Mọi phiên bản" },
    ...variants.map((v) => ({ value: v.id, label: `${v.name} · ${v.sku}` })),
  ];

  return (
    <div className="flex flex-col gap-4">
      <Panel
        title="Lịch sử kho"
        description={history.data && `${history.data.pagination.total} lần thay đổi`}
        flush
        actions={
          variants.length > 1 && (
            <SelectFilter
              label="Lọc theo phiên bản"
              value={history.variant}
              options={options}
              onChange={history.changeVariant}
              className="w-full sm:w-64"
            />
          )
        }
      >
        <DataTable
          caption="Lịch sử thay đổi tồn kho"
          columns={columns}
          rows={history.data?.items}
          isFetching={history.isFetching}
          isError={history.isError}
          onRetry={history.retry}
          emptyText="Chưa có thay đổi nào"
        />
      </Panel>
      {history.data && (
        <Pagination pagination={history.data.pagination} isFetching={history.isFetching} onChange={history.changePage} />
      )}
    </div>
  );
}
