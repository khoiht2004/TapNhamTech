"use client";

import Link from "next/link";
import { ShieldAlertIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import type { AccountType } from "@/types";

/** Đặt trong PrivateGuard. Chỉ chặn ở giao diện, backend vẫn kiểm tra quyền ở từng API */
export function RoleGuard({ roles, children }: { roles: AccountType[]; children: ReactNode }) {
  const { user } = useCurrentUser();
  if (user && roles.includes(user.accountType)) return children;

  const isStaff = user?.accountType === "STAFF";
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <ShieldAlertIcon className="text-destructive size-10" aria-hidden />
      <h1 className="typo-headline-sm text-on-surface">Bạn không có quyền vào trang này</h1>
      <p className="text-on-surface-variant max-w-md text-sm">
        {isStaff
          ? "Cần quyền truy cập thì liên hệ quản trị viên cửa hàng."
          : "Khu vực này chỉ dành cho nhân viên cửa hàng."}
      </p>
      <Button className="h-11 px-5" asChild>
        <Link href={isStaff ? routes.admin : routes.home}>
          {isStaff ? "Về Dashboard" : "Về trang chủ"}
        </Link>
      </Button>
    </main>
  );
}
