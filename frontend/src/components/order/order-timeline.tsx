import { ORDER_STATUS } from "@/config/order-status";
import { cn } from "@/lib/utils";
import type { OrderDetail } from "@/types";
import { formatTime, formatVN } from "@/utils/date";

type OrderTimelineProps = {
  /** changedBy: tên người đổi trạng thái, chỉ có ở trang quản trị */
  history: (OrderDetail["history"][number] & { changedBy?: string | null })[];
};

export function OrderTimeline({ history }: OrderTimelineProps) {
  return (
    <ol className="flex flex-col">
      {history.map((step, i) => {
        const isLatest = i === history.length - 1;
        return (
          <li key={step.id} className="relative flex gap-3 pb-4 last:pb-0">
            {!isLatest && <span className="absolute top-4 bottom-0 left-1.25 w-px bg-outline-variant" aria-hidden />}
            <span
              className={cn("mt-1.5 size-2.75 shrink-0 rounded-full", isLatest ? "bg-primary" : "bg-outline-variant")}
              aria-hidden
            />
            <div>
              <p className={cn("text-sm", isLatest && "font-semibold")}>{ORDER_STATUS[step.status].label}</p>
              <p className="text-xs text-on-surface-variant">
                <time dateTime={step.createdAt} className="tabular-nums">
                  {formatVN(step.createdAt)} {formatTime(step.createdAt)}
                </time>
                {step.changedBy && ` · ${step.changedBy}`}
                {step.note && ` · ${step.note}`}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
