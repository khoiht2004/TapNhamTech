import { ORDER_STATUS } from "@/config/order-status";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { label, icon: Icon, className } = ORDER_STATUS[status];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 typo-label-md", className)}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
