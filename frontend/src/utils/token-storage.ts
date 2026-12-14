import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants";
import type { TokenPair } from "@/types";

const isBrowser = () => typeof window !== "undefined";

/** Gom mọi thao tác localStorage về 1 chỗ (Base_FE cũ dùng lẫn lộn 2 bộ key) */
export const tokenStorage = {
  getAccessToken: () => (isBrowser() ? localStorage.getItem(ACCESS_TOKEN_KEY) : null),
  getRefreshToken: () => (isBrowser() ? localStorage.getItem(REFRESH_TOKEN_KEY) : null),

  save({ accessToken, refreshToken }: Pick<TokenPair, "accessToken" | "refreshToken">) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  },

  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};
