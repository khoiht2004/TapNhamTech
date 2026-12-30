"use client";

import Link from "next/link";
import { Loader2Icon, ShieldAlertIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { findNavItem } from "@/config/admin-nav";
import { routes } from "@/config/routes";
import { useAdminNav } from "@/hooks/use-admin-nav";
import { useCan } from "@/hooks/use-can";

/**
 * Đặt trong RoleGuard của khu quản trị: trang cần quyền của mục menu tương ứng.
 * Không có quyền xem Tổng quan thì chuyển thẳng tới trang đầu tiên được phép (VD vai trò Kho).
 * Chỉ chặn ở giao diện, backend vẫn kiểm tra ở từng API.
 */
export function PermissionGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { can } = useCan();
  const { groups } = useAdminNav();
  const item = findNavItem(pathname);
  const allowed = !item || can(...item.permissions);
  const firstHref = groups[0]?.items[0]?.href;
  const redirectHome = !allowed && pathname === routes.admin && Boolean(firstHref);

  useEffect(() => {
    if (redirectHome && firstHref) router.replace(firstHref);
  }, [redirectHome, firstHref, router]);

  if (allowed) return children;
  if (redirectHome) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <Loader2Icon
          className="text-muted-foreground size-6 animate-spin"
          aria-label="Đang chuyển trang"
        />
      </div>
    );
  }
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <ShieldAlertIcon className="text-destructive size-10" aria-hidden />
      <h1 className="typo-headline-sm text-on-surface">Bạn không có quyền vào trang này</h1>
      <p className="text-on-surface-variant max-w-md text-sm">
        Vai trò của bạn chưa được cấp quyền cho trang này. Cần thêm quyền thì liên hệ quản trị viên
        cửa hàng.
      </p>
      <Button className="h-11 px-5" asChild>
        <Link href={firstHref ?? routes.home}>
          {firstHref ? "Về trang làm việc" : "Về trang chủ"}
        </Link>
      </Button>
    </main>
  );
}
