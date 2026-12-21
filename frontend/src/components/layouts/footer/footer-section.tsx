import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Dùng chung cho link và nút bấm ở footer: vùng chạm đủ cao trên điện thoại */
export const footerLinkClass =
  "flex min-h-11 items-center gap-2 text-sm text-on-surface-variant underline-offset-4 transition-colors hover:text-primary hover:underline lg:min-h-8";

type FooterSectionProps = { title: string; className?: string; children: ReactNode };

export function FooterSection({ title, className, children }: FooterSectionProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-3", className)}>
      <h2 className="typo-title-sm text-on-surface">{title}</h2>
      {children}
    </div>
  );
}
