"use client";

import { LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLogout } from "@/hooks/use-logout";

export function UserInfo() {
  const { user } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-outline-variant bg-surface-lowest p-6">
      <p className="typo-title-md">
        Xin chào, <span className="text-primary">{user?.name ?? user?.email}</span>
      </p>
      <dl className="grid grid-cols-[8rem_1fr] gap-y-1 text-sm">
        <dt className="text-on-surface-variant">Email</dt>
        <dd>{user?.email}</dd>
        <dt className="text-on-surface-variant">Số điện thoại</dt>
        <dd className="tabular-nums">{user?.phone ?? "Chưa cập nhật"}</dd>
      </dl>
      <Button variant="outline" className="w-fit" onClick={logout} disabled={isLoggingOut}>
        <LogOutIcon aria-hidden />
        Đăng xuất
      </Button>
    </div>
  );
}
