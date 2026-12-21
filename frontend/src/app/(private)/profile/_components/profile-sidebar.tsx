"use client";

import Link from "next/link";
import { LogOutIcon, MapPinIcon, PackageIcon, ShieldCheckIcon, TicketPercentIcon, UserCogIcon } from "lucide-react";
import { UserAvatar } from "@/components/common/user-avatar";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import { useProfileSidebar } from "../_hooks/use-profile-sidebar";

const LINKS = [
  { href: routes.profile, label: "Hồ sơ & Bảo mật", icon: UserCogIcon },
  { href: routes.profileAddresses, label: "Sổ địa chỉ nhận hàng", icon: MapPinIcon },
  { href: routes.profileOrders, label: "Đơn hàng của tôi", icon: PackageIcon },
  { href: routes.profileCoupons, label: "Kho coupon của tôi", icon: TicketPercentIcon },
];

const ITEM = "flex min-h-11 w-full items-center gap-3 rounded-sm px-3 typo-label-lg transition-colors";

export function ProfileSidebar() {
  const { pathname, user, counts, logout, isLoggingOut } = useProfileSidebar();
  if (!user) return null;

  return (
    <aside className="hidden md:block rounded-lg border border-outline-variant bg-surface-lowest p-2 lg:sticky lg:top-24">
      <div className="flex items-center gap-3 border-b border-outline-variant px-3 pt-2 pb-4">
        <UserAvatar user={user} className="size-10" />
        <div className="min-w-0">
          <p className="truncate typo-title-sm text-on-surface">{user.name ?? "Khách hàng"}</p>
          <p className="truncate text-xs text-on-surface-variant">{user.email}</p>
        </div>
      </div>

      <nav aria-label="Tài khoản" className="flex flex-col gap-1 py-2">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          const count = counts[href] ?? 0;
          return (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(ITEM, isActive ? "bg-surface-high text-primary" : "text-on-surface hover:bg-surface-low")}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">{label}</span>
              {count > 0 && (
                <span className="rounded-full bg-surface-variant px-2 py-0.5 typo-label-md tabular-nums">{count}</span>
              )}
            </Link>
          );
        })}
        <span className={cn(ITEM, "text-on-surface-variant")}>
          <ShieldCheckIcon className="size-5 shrink-0" aria-hidden />
          <span className="flex-1">Tra cứu bảo hành</span>
          <span className="rounded-sm bg-surface-container px-2 py-0.5 text-[11px] font-medium">Sắp có</span>
        </span>
      </nav>

      <div className="border-t border-outline-variant pt-2">
        <button
          type="button"
          onClick={logout}
          disabled={isLoggingOut}
          className={cn(ITEM, "cursor-pointer text-destructive hover:bg-surface-low disabled:opacity-60")}
        >
          <LogOutIcon className="size-5 shrink-0" aria-hidden />
          {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
        </button>
      </div>
    </aside>
  );
}
