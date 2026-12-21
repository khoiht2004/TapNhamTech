import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  /** undefined = đang tải */
  value?: string;
  hint?: ReactNode;
  icon?: LucideIcon;
  /** Màu nền ô icon */
  iconClassName?: string;
  valueClassName?: string;
  href?: string;
};

const CARD = "flex flex-col gap-1.5 rounded-lg border border-outline-variant bg-surface-lowest p-3 sm:p-4";

/** Đặt trong <dl> (StatGrid) */
export function StatCard({ label, value, hint, icon: Icon, iconClassName, valueClassName, href }: StatCardProps) {
  return (
    <div className={cn(CARD, href && "relative transition-colors focus-within:border-primary hover:border-primary")}>
      <dt className="flex items-start justify-between gap-2 typo-label-md text-on-surface-variant">
        {href ? (
          <Link
            href={href}
            className="pt-1 outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-3 focus-visible:after:ring-ring/50"
          >
            {label}
          </Link>
        ) : (
          <span className="pt-1">{label}</span>
        )}
        {Icon && <Icon className={cn("size-8 shrink-0 rounded-sm p-2", iconClassName)} aria-hidden />}
      </dt>
      <dd className="mt-auto flex flex-col gap-1">
        {value === undefined ? (
          <Skeleton className="h-8 w-32" />
        ) : (
          <span className={cn("typo-headline-md text-on-surface tabular-nums max-sm:text-lg", valueClassName)}>{value}</span>
        )}
        {hint && <span className="text-xs text-on-surface-variant">{hint}</span>}
      </dd>
    </div>
  );
}

export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4", className)}>{children}</dl>;
}
