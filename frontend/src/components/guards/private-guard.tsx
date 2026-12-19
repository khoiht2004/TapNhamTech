"use client";

import { Loader2Icon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { useAppSelector } from "@/store/hooks";

/**
 * Chặn route cần đăng nhập.
 * Lưu ý: đây chỉ là chặn ở UI. Dữ liệu thật được bảo vệ bởi backend (authRequired).
 */
export function PrivateGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isChecked } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isChecked && !user) {
      router.replace(`${routes.login}?redirect=${encodeURIComponent(pathname + window.location.search)}`);
    }
  }, [isChecked, user, router, pathname]);

  if (!isChecked || !user) {
    return (
      <div className="flex flex-1 items-center justify-center py-20">
        <Loader2Icon className="text-muted-foreground size-6 animate-spin" />
      </div>
    );
  }

  return children;
}
