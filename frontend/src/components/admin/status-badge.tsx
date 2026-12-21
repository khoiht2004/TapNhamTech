import type { StatusStyle } from "@/config/admin-status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status: { label, icon: Icon, className } }: { status: StatusStyle }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 typo-label-md", className)}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  );
}
