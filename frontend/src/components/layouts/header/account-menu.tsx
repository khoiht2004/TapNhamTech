"use client";

import Link from "next/link";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LogInIcon,
  LogOutIcon,
  ShieldCheckIcon,
  UserIcon,
} from "lucide-react";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ACCOUNT_TYPE_LABEL } from "@/config/admin-status";
import { ACCOUNT_MENU_LINKS, type AccountMenuLink } from "@/config/account-menu";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLogout } from "@/hooks/use-logout";

export function AccountMenu() {
  const { user: currentUser } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();
  // Lần hydrate đầu phải khớp HTML server (server luôn chưa có user)
  const isHydrated = useIsHydrated();
  const user = isHydrated ? currentUser : null;

  if (!user) {
    return (
      <Button className="h-10 gap-1.5 px-3" asChild>
        <Link href={routes.login} aria-label="Đăng nhập">
          <UserIcon className="size-5 sm:hidden" aria-hidden />
          <p className="typo-label-lg hidden items-center gap-2 sm:flex">
            <LogInIcon aria-hidden />
            Đăng nhập
          </p>
        </Link>
      </Button>
    );
  }

  const displayName = user.name ?? user.email;
  const isStaff = user.accountType === "ADMIN" || user.accountType === "STAFF";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button className="group bg-surface-lowest text-on-surface hover:bg-surface-low inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-lg py-1.5 pr-3 pl-2 shadow-sm transition-colors outline-none">
          <UserAvatar user={user} className="size-8" online />
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="typo-title-sm max-w-36 truncate">{displayName}</span>
          </span>
          <ChevronDownIcon
            className="text-on-surface-variant size-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-80 overflow-hidden rounded-lg p-0 shadow-xl"
      >
        <DropdownMenuGroup className="flex flex-col gap-0.5 p-1.5">
          {ACCOUNT_MENU_LINKS.map((item) => (
            <MenuRow key={item.label} item={item} />
          ))}

          {isStaff && (
            <>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem asChild className="cursor-pointer justify-between px-3 py-2">
                <Link href={routes.admin}>
                  <span className="flex items-center gap-2.5">
                    <ShieldCheckIcon className="text-tnt-secondary size-4.5" aria-hidden />
                    <span className="typo-label-lg">Trang quản trị</span>
                  </span>
                  <span className="bg-secondary-container text-on-secondary-container rounded-sm px-2 py-0.5 text-[11px] font-medium">
                    {ACCOUNT_TYPE_LABEL[user.accountType]}
                  </span>
                </Link>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>

        <div className="border-outline-variant border-t p-1.5">
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onSelect={logout}
            className="gap-2.5 px-3 py-2"
          >
            <LogOutIcon className="size-4.5" aria-hidden />
            <span className="typo-label-lg">
              {isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất tài khoản"}
            </span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MenuRow({ item }: { item: AccountMenuLink }) {
  const { label, icon: Icon, href } = item;
  const content = (
    <>
      <span className="flex items-center gap-2.5">
        <Icon className="text-primary size-4.5" aria-hidden />
        <span className="typo-label-lg">{label}</span>
      </span>
      {href ? (
        <ChevronRightIcon className="text-on-surface-variant size-4" aria-hidden />
      ) : (
        <span className="bg-surface-container text-on-surface-variant rounded-sm px-2 py-0.5 text-[11px] font-medium">
          Sắp có
        </span>
      )}
    </>
  );

  if (!href) {
    return (
      <DropdownMenuItem disabled className="justify-between px-3 py-2">
        {content}
      </DropdownMenuItem>
    );
  }
  return (
    <DropdownMenuItem asChild className="cursor-pointer justify-between px-3 py-2">
      <Link href={href}>{content}</Link>
    </DropdownMenuItem>
  );
}
