"use client";

import Link from "next/link";
import { LogOutIcon } from "lucide-react";
import { UserAvatar } from "@/components/common/user-avatar";
import { ACCOUNT_MENU_LINKS } from "@/config/account-menu";
import { cn } from "@/lib/utils";
import { useProfileSidebar } from "../_hooks/use-profile-sidebar";

const ITEM =
  "flex min-h-11 w-full items-center gap-3 rounded-sm px-3 typo-label-lg transition-colors";

export function ProfileSidebar() {
  const { pathname, user, counts, logout, isLoggingOut } = useProfileSidebar();
  if (!user) return null;

  return (
    <aside className="border-outline-variant bg-surface-lowest hidden rounded-lg border p-2 md:block lg:sticky lg:top-24">
      <div className="border-outline-variant flex items-center gap-3 border-b px-3 pt-2 pb-4">
        <UserAvatar user={user} className="size-10" />
        <div className="min-w-0">
          <p className="typo-title-sm text-on-surface truncate">{user.name ?? "Khách hàng"}</p>
          <p className="text-on-surface-variant truncate text-xs">{user.email}</p>
        </div>
      </div>

      <nav aria-label="Tài khoản" className="flex flex-col gap-1 py-2">
        {ACCOUNT_MENU_LINKS.map(({ href, label, icon: Icon }) => {
          const isActive = href === pathname;
          const count = href ? (counts[href] ?? 0) : 0;
          return href ? (
            <Link
              key={href}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                ITEM,
                isActive ? "bg-surface-high text-primary" : "text-on-surface hover:bg-surface-low",
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">{label}</span>
              {count > 0 && (
                <span className="bg-surface-variant typo-label-md rounded-full px-2 py-0.5 tabular-nums">
                  {count}
                </span>
              )}
            </Link>
          ) : (
            <span key={label} className={cn(ITEM, "text-on-surface-variant")}>
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="flex-1">{label}</span>
              <span className="bg-surface-container rounded-sm px-2 py-0.5 text-[11px] font-medium">
                Sắp có
              </span>
            </span>
          );
        })}
      </nav>

      <div className="border-outline-variant border-t pt-2">
        <button
          type="button"
          onClick={logout}
          disabled={isLoggingOut}
          className={cn(
            ITEM,
            "text-destructive hover:bg-surface-low cursor-pointer disabled:opacity-60",
          )}
        >
          <LogOutIcon className="size-5 shrink-0" aria-hidden />
          {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất"}
        </button>
      </div>
    </aside>
  );
}
