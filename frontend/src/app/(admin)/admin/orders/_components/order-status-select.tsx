import { OrderStatusBadge } from "@/components/order/order-status-badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUS } from "@/config/order-status";
import { useCan } from "@/hooks/use-can";
import { cn } from "@/lib/utils";
import type { AdminOrder, OrderStatus } from "@/types";

type OrderStatusSelectProps = {
  order: AdminOrder;
  disabled: boolean;
  onChange: (status: OrderStatus) => void;
};

/** Nút mang màu của trạng thái hiện tại. Chỉ liệt kê bước tiếp theo hợp lệ, đơn đã kết thúc thì hiện nhãn */
export function OrderStatusSelect({ order, disabled, onChange }: OrderStatusSelectProps) {
  const { can } = useCan();
  // Chỉ xem đơn (không có order.update_status): hiện trạng thái, không cho đổi
  if (order.nextStatuses.length === 0 || !can("order.update_status"))
    return <OrderStatusBadge status={order.status} />;

  return (
    <Select
      value={order.status}
      disabled={disabled}
      onValueChange={(value) => onChange(value as OrderStatus)}
    >
      <SelectTrigger
        aria-label={`Trạng thái đơn ${order.code}`}
        className={cn(
          "typo-label-lg w-44 rounded-full border-transparent px-3.5 hover:border-current data-[size=default]:h-11 [&_[data-slot=select-value]_svg]:size-4 [&_[data-slot=select-value]_svg]:p-0 [&_svg]:text-current!",
          ORDER_STATUS[order.status].className,
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="min-w-52">
        <StatusItem status={order.status} />
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Chuyển sang</SelectLabel>
          {order.nextStatuses.map((status) => (
            <StatusItem key={status} status={status} />
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}

function StatusItem({ status }: { status: OrderStatus }) {
  const { label, icon: Icon, className } = ORDER_STATUS[status];
  return (
    <SelectItem value={status} className="min-h-11 px-2">
      <Icon className={cn("size-7 rounded-full p-1.5", className)} aria-hidden />
      {label}
    </SelectItem>
  );
}
