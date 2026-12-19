"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useAutoRefreshToken } from "@/hooks/use-auto-refresh-token";
import { useIsHydrated } from "@/hooks/use-is-hydrated";
import { useGetMeQuery } from "@/services/auth.service";
import { loggedOut } from "@/store/slices/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import { tokenStorage } from "@/utils/token-storage";

/** /auth/me lỗi tạm thời (mất mạng, server restart) → thử lại sau khoảng này */
const RETRY_MS = 10_000;

export function AuthInitializer() {
  const dispatch = useAppDispatch();

  // Server snapshot = false → HTML server và lần hydrate đầu khớp nhau,
  // sau đó client mới đọc localStorage
  const hasToken = useSyncExternalStore(
    tokenStorage.subscribe,
    () => Boolean(tokenStorage.getAccessToken()),
    () => false,
  );
  const isHydrated = useIsHydrated();

  useEffect(() => {
    // Chưa từng đăng nhập, hoặc token vừa bị xóa (kể cả do tab khác đăng xuất)
    if (isHydrated && !hasToken) dispatch(loggedOut());
  }, [isHydrated, hasToken, dispatch]);

  const { isError, refetch } = useGetMeQuery(undefined, { skip: !hasToken, refetchOnMountOrArgChange: true });
  useEffect(() => {
    // Còn token mà lỗi = chưa bị đăng xuất, chỉ là chưa lấy được user
    if (!hasToken || !isError) return;
    const timer = setTimeout(refetch, RETRY_MS);
    return () => clearTimeout(timer);
  }, [hasToken, isError, refetch]);

  useAutoRefreshToken();
  return null;
}
