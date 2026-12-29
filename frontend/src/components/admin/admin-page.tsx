"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { HouseIcon } from "lucide-react";
import { NotificationBell } from "@/components/admin/notifications/notification-bell";
import type { BreadcrumbEntry } from "@/components/common/page-breadcrumb";
import { AdminMobileNav } from "@/components/layouts/admin/admin-mobile-nav";
import { AdminSidebarToggle } from "@/components/layouts/admin/admin-sidebar-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { routes } from "@/config/routes";
import { useStoreInfo } from "@/hooks/use-store-info";

type AdminPageProps = {
  title: string;
  /** Trang cha, nếu có */
  parent?: Required<BreadcrumbEntry>;
  /** Nút/bộ lọc ở góc phải thanh trên */
  actions?: ReactNode;
  children: ReactNode;
};

/** Thanh trên (breadcrumb + nút) và vùng nội dung của 1 trang quản trị */
export function AdminPage({ title, parent, actions, children }: AdminPageProps) {
  const { shortName } = useStoreInfo();

  return (
    <>
      <header className="border-outline-variant bg-surface-lowest sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <AdminMobileNav />
          <AdminSidebarToggle />
          <Breadcrumb className="border-outline-variant bg-surface-low min-w-0 rounded-lg border px-3.5">
            <BreadcrumbList className="min-h-11 flex-nowrap">
              <BreadcrumbItem className="hidden sm:inline-flex">
                <BreadcrumbLink asChild>
                  <Link href={routes.admin} className="flex min-h-11 items-center gap-1.5 text-xs">
                    <HouseIcon className="size-4" aria-hidden />
                    Quản trị {shortName}
                  </Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden sm:block" />
              {parent && (
                <Fragment>
                  <BreadcrumbItem className="hidden sm:inline-flex">
                    <BreadcrumbLink asChild>
                      <Link href={parent.href} className="flex min-h-11 items-center text-xs">
                        {parent.label}
                      </Link>
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden sm:block" />
                </Fragment>
              )}
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="typo-label-md text-primary truncate">
                  {title}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <NotificationBell />
        </div>
      </header>

      <main
        id="noi-dung"
        tabIndex={-1}
        className="flex flex-1 flex-col gap-6 p-4 pb-16 outline-none sm:p-6"
      >
        <h1 className="sr-only">{title}</h1>
        {children}
      </main>
    </>
  );
}
