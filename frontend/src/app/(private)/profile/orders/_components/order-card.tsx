import { Button } from "@/components/ui/button";
import type { Order, OrderStatus } from "@/types";
import { formatTime, formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { OrderItems } from "@/components/order/order-items";
import { OrderStatusBadge } from "@/components/order/order-status-badge";

type OrderCardProps = {
  order: Order;
  onView: () => void;
  onCancel: () => void;
  onReorder: () => void;
  isReordering: boolean;
};

/** Đơn đã kết thúc → cho mua lại */
const CLOSED: OrderStatus[] = ["DELIVERED", "CANCELLED", "RETURNED"];

export function OrderCard({ order, onView, onCancel, onReorder, isReordering }: OrderCardProps) {
  return (
    <li className="border-outline-variant bg-surface-lowest overflow-hidden rounded-lg border">
      <div className="border-outline-variant bg-surface-low flex flex-wrap items-center justify-between gap-2 border-b px-4 py-3 sm:px-6">
        <p className="text-on-surface-variant flex flex-wrap items-center gap-x-3 text-xs tabular-nums">
          <span className="text-primary font-mono text-sm">#{order.code}</span>
          <time dateTime={order.createdAt}>
            {formatVN(order.createdAt)} · {formatTime(order.createdAt)}
          </time>
        </p>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="flex flex-col gap-4 px-4 py-5 sm:px-6">
        <OrderItems items={order.items} />
        {order.cancelReason && (
          <p className="text-on-surface-variant text-sm">Lý do: {order.cancelReason}</p>
        )}
      </div>

      <div className="border-outline-variant flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-baseline gap-2">
          <span className="text-on-surface-variant text-xs">Tổng thanh toán:</span>
          <span className="typo-title-lg text-primary tabular-nums">
            {formatPrice(order.total)}
          </span>
        </p>
        <div className="flex gap-2">
          <Button variant="outline" className="h-10 flex-1 px-4 sm:flex-none" onClick={onView}>
            Xem chi tiết
          </Button>
          {order.status === "PENDING" && (
            <Button
              variant="outline"
              className="border-destructive text-destructive hover:bg-destructive/5 hover:text-destructive h-10 flex-1 px-4 sm:flex-none"
              onClick={onCancel}
            >
              Hủy đơn
            </Button>
          )}
          {CLOSED.includes(order.status) && (
            <Button
              className="h-10 flex-1 px-4 sm:flex-none"
              onClick={onReorder}
              disabled={isReordering}
            >
              Mua lại
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
