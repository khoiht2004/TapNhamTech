import { Panel } from "@/components/admin/panel";
import { StatCard, StatGrid } from "@/components/admin/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { ORDER_STATUS } from "@/config/order-status";
import { cn } from "@/lib/utils";
import type { OrderStats, OrderStatsPeriod } from "@/types";
import { formatPrice } from "@/utils/format";

const PERIOD_LABEL: Record<OrderStatsPeriod, string> = {
  day: "hôm nay",
  month: "tháng này",
  year: "năm nay",
};

/** Thứ tự cố định: màu luôn gắn với 1 trạng thái */
const SEGMENTS = [
  { key: "delivered", label: "Hoàn thành", className: ORDER_STATUS.DELIVERED.solid },
  { key: "shipping", label: "Đang giao", className: ORDER_STATUS.SHIPPING.solid },
  { key: "processing", label: "Đang xử lý", className: ORDER_STATUS.CONFIRMED.solid },
  { key: "pending", label: "Chờ xác nhận", className: ORDER_STATUS.PENDING.solid },
  { key: "cancelled", label: "Đã hủy, đã trả", className: ORDER_STATUS.CANCELLED.solid },
] as const;

export function OrderStatsSection({
  stats,
  period,
}: {
  stats?: OrderStats;
  period: OrderStatsPeriod;
}) {
  const count = (value?: number) => (value === undefined ? undefined : `${value} đơn`);
  const closed = stats ? stats.delivered + stats.cancelled : 0;

  return (
    <>
      <StatGrid className="xl:grid-cols-5 max-xl:[&>:last-child]:col-span-2">
        <StatCard label={`Tổng số đơn (${PERIOD_LABEL[period]})`} value={count(stats?.total)} />
        <StatCard
          label="Chờ xác nhận"
          value={count(stats?.pending)}
          valueClassName="text-warning"
        />
        <StatCard label="Đang giao" value={count(stats?.shipping)} valueClassName="text-shipping" />
        <StatCard
          label="Hoàn thành"
          value={count(stats?.delivered)}
          valueClassName="text-success"
        />
        <StatCard
          label="Doanh thu (trừ đơn hủy, trả)"
          value={stats && formatPrice(stats.revenue)}
          valueClassName="text-primary"
        />
      </StatGrid>

      <Panel
        title="Tỷ lệ trạng thái đơn hàng"
        actions={
          stats &&
          closed > 0 && (
            <span className="text-on-surface-variant text-xs tabular-nums">
              Giao thành công: {Math.round((stats.delivered / closed) * 100)}% số đơn đã kết thúc
            </span>
          )
        }
      >
        {!stats && <Skeleton className="h-12" />}
        {stats?.total === 0 && (
          <p className="text-on-surface-variant text-sm">Chưa có đơn nào {PERIOD_LABEL[period]}</p>
        )}
        {stats && stats.total > 0 && (
          <div className="flex flex-col gap-3">
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full" aria-hidden>
              {SEGMENTS.filter(({ key }) => stats[key] > 0).map(({ key, className }) => (
                <div key={key} className={className} style={{ flexGrow: stats[key] }} />
              ))}
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {SEGMENTS.map(({ key, label, className }) => (
                <li
                  key={key}
                  className="typo-label-md text-on-surface flex items-center gap-2 tabular-nums"
                >
                  <span className={cn("size-2.5 rounded-full", className)} aria-hidden />
                  {label}: {stats[key]} ({Math.round((stats[key] / stats.total) * 100)}%)
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
    </>
  );
}
