import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type PanelProps = {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Bảng cần sát mép khung nên không có lề */
  flush?: boolean;
};

/** Khung trắng có tiêu đề, dùng cho mọi khối nội dung của trang quản trị */
export function Panel({ title, description, actions, children, className, flush }: PanelProps) {
  return (
    <section className={cn("overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="typo-title-md text-on-surface">{title}</h2>
          {description && <p className="text-xs text-on-surface-variant">{description}</p>}
        </div>
        {actions}
      </div>
      <div className={cn(flush ? "border-t border-outline-variant" : "px-4 pb-6 sm:px-6")}>{children}</div>
    </section>
  );
}
