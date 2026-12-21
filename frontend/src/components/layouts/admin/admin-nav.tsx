"use client";

import Link from "next/link";
import { LogOutIcon, StoreIcon } from "lucide-react";
import { ComingSoonTag } from "@/components/admin/coming-soon-notice";
import { BrandLogo } from "@/components/common/brand-logo";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL } from "@/config/admin-status";
import { routes } from "@/config/routes";
import { useAdminNav } from "@/hooks/use-admin-nav";
import { useLogout } from "@/hooks/use-logout";
import { cn } from "@/lib/utils";

/** Nội dung thanh bên, dùng chung cho sidebar máy tính và menu trượt trên điện thoại */
export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const { user, groups } = useAdminNav();
  const { logout, isLoggingOut } = useLogout();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center border-b border-outline-variant px-4">
        <BrandLogo tagline="Trang quản trị" />
      </div>

      <nav aria-label="Menu quản trị" className="flex flex-1 flex-col gap-4 overflow-y-auto px-4 py-4">
        {groups.map((group) => (
          <div key={group.label} className="flex flex-col gap-1">
            <p className="px-3 pb-1 typo-label-md text-on-surface-variant">{group.label}</p>
            <ul className="flex flex-col gap-1">
              {group.items.map(({ label, href, icon: Icon, comingSoon, isActive }) => (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 typo-label-lg transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      isActive ? "bg-surface-variant font-semibold text-primary" : "text-on-surface hover:bg-surface-low",
                    )}
                  >
                    <Icon className="size-4.5 shrink-0" aria-hidden />
                    <span className="flex-1">{label}</span>
                    {comingSoon && <ComingSoonTag />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="flex shrink-0 flex-col gap-3 border-t border-outline-variant p-4">
        <Button variant="outline" className="h-11 bg-surface-low text-primary" asChild>
          <Link href={routes.home}>
            <StoreIcon aria-hidden />
            Mở trang bán hàng
          </Link>
        </Button>
        {user && (
          <div className="flex items-center gap-2.5 px-1">
            <UserAvatar user={user} className="size-9" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate typo-title-sm text-on-surface">{user.name ?? user.email}</span>
              <span className="text-xs text-on-surface-variant">{ROLE_LABEL[user.role]}</span>
            </div>
            <Button
              variant="ghost"
              className="size-11 text-on-surface-variant hover:text-destructive"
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
