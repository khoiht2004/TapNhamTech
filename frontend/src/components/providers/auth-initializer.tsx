"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useGetMeQuery } from "@/services/auth.service";
import { markChecked } from "@/store/slices/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import { tokenStorage } from "@/utils/token-storage";

const subscribe = () => () => {};

/** Khôi phục phiên đăng nhập khi mở app (gọi /auth/me nếu đang có token) */
export function AuthInitializer() {
  const dispatch = useAppDispatch();

  // Server snapshot = false → HTML server và lần hydrate đầu khớp nhau,
  // sau đó client mới đọc localStorage
  const hasToken = useSyncExternalStore(
    subscribe,
    () => Boolean(tokenStorage.getAccessToken()),
    () => false,
  );
  const isHydrated = useIsHydrated();

  useEffect(() => {
    if (isHydrated && !hasToken) dispatch(markChecked());
  }, [isHydrated, hasToken, dispatch]);

  useGetMeQuery(undefined, { skip: !hasToken });
  return null;
}
