import Link from "next/link";
import { Fragment } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

export type BreadcrumbEntry = { label: string; href?: string };

type PageBreadcrumbProps = { items: BreadcrumbEntry[]; className?: string };

/** Breadcrumb dạng "pill" theo DESIGN.md, luôn bắt đầu bằng "Trang chủ" */
export function PageBreadcrumb({ items, className }: PageBreadcrumbProps) {
  const all: BreadcrumbEntry[] = [{ label: "Trang chủ", href: routes.home }, ...items];

  return (
    <Breadcrumb
      className={cn(
        "inline-flex w-fit rounded-lg border border-outline-variant bg-surface-lowest px-4 py-2",
        className,
      )}
    >
      <BreadcrumbList>
        {all.map((item, i) => (
          <Fragment key={item.label}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {item.href && i < all.length - 1 ? (
                <BreadcrumbLink asChild>
                  <Link href={item.href}>{item.label}</Link>
                </BreadcrumbLink>
              ) : (
                <BreadcrumbPage className="typo-label-md text-primary">{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}
