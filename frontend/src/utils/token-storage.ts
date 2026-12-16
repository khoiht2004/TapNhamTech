import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants";
import type { TokenPair } from "@/types";

const isBrowser = () => typeof window !== "undefined";

/** "Ghi nhớ đăng nhập" → localStorage, không ghi nhớ → sessionStorage (mất khi đóng tab) */
const read = (key: string) =>
  isBrowser() ? (localStorage.getItem(key) ?? sessionStorage.getItem(key)) : null;

/** Lần refresh token sau giữ nguyên nơi lưu cũ */
const isRemembered = () => isBrowser() && localStorage.getItem(REFRESH_TOKEN_KEY) !== null;

export const tokenStorage = {
  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),

  save(
    { accessToken, refreshToken }: Pick<TokenPair, "accessToken" | "refreshToken">,
    remember = isRemembered(),
  ) {
    tokenStorage.clear();
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(ACCESS_TOKEN_KEY, accessToken);
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  clear() {
    for (const storage of [localStorage, sessionStorage]) {
      storage.removeItem(ACCESS_TOKEN_KEY);
      storage.removeItem(REFRESH_TOKEN_KEY);
    }
  },
};
