"use client";

import Link from "next/link";
import {
  ChevronDownIcon,
  ChevronRightIcon,
  LogInIcon,
  LogOutIcon,
  MapPinIcon,
  ShieldCheckIcon,
  TicketPercentIcon,
  TruckIcon,
  UserCogIcon,
  UserIcon,
  WrenchIcon,
  type LucideIcon,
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
import { ROLE_LABEL } from "@/config/admin-status";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useLogout } from "@/hooks/use-logout";

type MenuLink = { label: string; icon: LucideIcon; href?: string };

/** href = undefined → trang chưa làm, hiện item disabled kèm nhãn "Sắp có" */
const MENU_LINKS: MenuLink[] = [
  { label: "Hồ sơ & Bảo mật", icon: UserCogIcon, href: routes.profile },
  { label: "Đơn hàng của tôi", icon: TruckIcon, href: routes.profileOrders },
  { label: "Kho coupon của tôi", icon: TicketPercentIcon, href: routes.profileCoupons },
  { label: "Sổ địa chỉ nhận hàng", icon: MapPinIcon, href: routes.profileAddresses },
  { label: "Tra cứu bảo hành", icon: WrenchIcon },
];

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
          <p className="hidden sm:flex typo-label-lg items-center gap-2"><LogInIcon aria-hidden />Đăng nhập</p>
        </Link>
      </Button>
    );
  }

  const displayName = user.name ?? user.email;
  const isStaff = user.role === "ADMIN" || user.role === "STAFF";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          className="group inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-lg bg-surface-lowest py-1.5 pr-3 pl-2 text-on-surface shadow-sm transition-colors outline-none hover:bg-surface-low"
        >
          <UserAvatar user={user} className="size-8" online />
          <span className="hidden flex-col items-start leading-tight sm:flex">
            <span className="max-w-36 truncate typo-title-sm">{displayName}</span>
          </span>
          <ChevronDownIcon
            className="size-4 text-on-surface-variant transition-transform duration-200 group-data-[state=open]:rotate-180"
            aria-hidden
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" sideOffset={8} className="w-80 overflow-hidden rounded-lg p-0 shadow-xl">
        <DropdownMenuGroup className="flex flex-col gap-0.5 p-1.5">
          {MENU_LINKS.map((item) => (
            <MenuRow key={item.label} item={item} />
          ))}

          {isStaff && (
            <>
              <DropdownMenuSeparator className="my-1" />
              <DropdownMenuItem asChild className="cursor-pointer justify-between px-3 py-2">
                <Link href={routes.admin}>
                <span className="flex items-center gap-2.5">
                  <ShieldCheckIcon className="size-4.5 text-tnt-secondary" aria-hidden />
                  <span className="typo-label-lg">Trang quản trị</span>
                </span>
                <span className="rounded-sm bg-secondary-container px-2 py-0.5 text-[11px] font-medium text-on-secondary-container">
                  {ROLE_LABEL[user.role]}
                </span>
                </Link>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>

        <div className="border-t border-outline-variant p-1.5">
          <DropdownMenuItem
            variant="destructive"
            disabled={isLoggingOut}
            onSelect={logout}
            className="gap-2.5 px-3 py-2"
          >
            <LogOutIcon className="size-4.5" aria-hidden />
            <span className="typo-label-lg">{isLoggingOut ? "Đang đăng xuất..." : "Đăng xuất tài khoản"}</span>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function MenuRow({ item }: { item: MenuLink }) {
  const { label, icon: Icon, href } = item;
  const content = (
    <>
      <span className="flex items-center gap-2.5">
        <Icon className="size-4.5 text-primary" aria-hidden />
        <span className="typo-label-lg">{label}</span>
      </span>
      {href ? (
        <ChevronRightIcon className="size-4 text-on-surface-variant" aria-hidden />
      ) : (
        <span className="rounded-sm bg-surface-container px-2 py-0.5 text-[11px] font-medium text-on-surface-variant">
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
