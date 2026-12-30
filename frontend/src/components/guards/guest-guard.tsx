"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAppSelector } from "@/store/hooks";
import { getRedirectPath } from "@/utils/redirect-path";

/** Đã đăng nhập thì không cho vào trang login/register nữa */
export function GuestGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);

  useEffect(() => {
    if (user) router.replace(getRedirectPath(user.accountType));
  }, [user, router]);

  return children;
}
