"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { routes } from "@/config/routes";
import { useAppSelector } from "@/store/hooks";

/** Đã đăng nhập thì không cho vào trang login/register nữa */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    if (user) router.replace(routes.dashboard);
  }, [user, router]);

  return children;
}
