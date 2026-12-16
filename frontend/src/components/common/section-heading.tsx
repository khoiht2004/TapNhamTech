import Link from "next/link";
import { ChevronRightIcon, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type SectionHeadingProps = {
  title: string;
  icon?: LucideIcon;
  href?: string;
  linkLabel?: string;
  /** Nội dung phụ cạnh tiêu đề (vd đồng hồ đếm ngược) */
  extra?: ReactNode;
};

export function SectionHeading({ title, icon: Icon, href, linkLabel = "Xem tất cả", extra }: SectionHeadingProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <h2 className="flex items-center gap-2 typo-headline-md text-on-surface">
          {Icon && <Icon className="size-6 text-tnt-secondary" aria-hidden />}
          {title}
        </h2>
        {extra}
      </div>
      {href && (
        <Link href={href} className="inline-flex items-center gap-1 typo-label-lg text-primary hover:underline">
          {linkLabel}
          <ChevronRightIcon className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
