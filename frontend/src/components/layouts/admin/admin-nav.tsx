"use client";

import Link from "next/link";
import { LogOutIcon, StoreIcon } from "lucide-react";
import { ComingSoonTag } from "@/components/admin/coming-soon-notice";
import { BrandLogo } from "@/components/common/brand-logo";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE_LABEL } from "@/config/admin-status";
import { routes } from "@/config/routes";
import { useAdminNav } from "@/hooks/use-admin-nav";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";

/**
 * Nội dung thanh bên, dùng chung cho sidebar máy tính và menu trượt trên điện thoại.
 * collapsed: chỉ còn icon, tên trang vẫn đọc được qua sr-only và hiện khi rê chuột (title)
 */
export function AdminNav({
  onNavigate,
  collapsed = false,
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const { user, groups } = useAdminNav();
  const { logout, isLoggingOut } = useLogout();

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "border-outline-variant flex h-16 shrink-0 items-center border-b",
          collapsed ? "justify-center" : "px-4",
        )}
      >
        <BrandLogo tagline="Trang quản trị" compact={collapsed} />
      </div>

      <nav
        aria-label="Menu quản trị"
        className={cn(
          "flex flex-1 flex-col gap-4 overflow-y-auto py-4",
          collapsed ? "px-3" : "px-4",
        )}
      >
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <p
              className={cn(
                "typo-label-md text-on-surface-variant px-3 pb-1",
                collapsed && "sr-only",
              )}
            >
              {group.label}
            </p>
            <ul className="flex flex-col gap-1">
              {group.items.map(({ label, href, icon: Icon, comingSoon, isActive }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    title={collapsed ? label : undefined}
                    className={cn(
                      "typo-label-lg focus-visible:ring-ring/50 flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 transition-colors outline-none focus-visible:ring-3",
                      isActive
                        ? "bg-surface-variant text-primary font-semibold"
                        : "text-on-surface hover:bg-surface-low",
                      collapsed && "justify-center px-0",
                    )}
                  >
                    <Icon
                      className={cn("shrink-0", collapsed ? "size-5" : "size-4.5")}
                      aria-hidden
                    />
                    <span className={cn("flex-1", collapsed && "sr-only")}>{label}</span>
                    {comingSoon && !collapsed && <ComingSoonTag />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className={cn(
          "border-outline-variant flex shrink-0 flex-col gap-3 border-t",
          collapsed ? "items-center p-3" : "p-4",
        )}
      >
        <Button
          variant="outline"
          className={cn("bg-surface-low text-primary h-11", collapsed && "w-11 px-0")}
          title={collapsed ? "Mở trang bán hàng" : undefined}
          asChild
        >
          <Link href={routes.home}>
            <StoreIcon aria-hidden />
            <span className={cn(collapsed && "sr-only")}>Mở trang bán hàng</span>
          </Link>
        </Button>
        {user && (
          <div className={cn("flex items-center", collapsed ? "flex-col" : "gap-2.5 px-1")}>
            <UserAvatar user={user} className={`size-9 ${collapsed ? "hidden" : "block"}`} />
            <div className={cn("flex min-w-0 flex-1 flex-col", collapsed && "sr-only")}>
              <span className="typo-title-sm text-on-surface truncate">
                {user.name ?? user.email}
              </span>
              <span className="text-on-surface-variant text-xs">
                {ACCOUNT_TYPE_LABEL[user.accountType]}
              </span>
            </div>
            <Button
              variant="ghost"
              className="text-on-surface-variant hover:text-destructive size-11"
              aria-label="Đăng xuất"
              title="Đăng xuất"
              disabled={isLoggingOut}
              onClick={logout}
            >
              <LogOutIcon className="size-5" aria-hidden />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
