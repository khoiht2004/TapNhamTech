import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from "@/constants";
import type { TokenPair } from "@/types";

const isBrowser = () => typeof window !== "undefined";

/** "Ghi nhớ đăng nhập" → localStorage, không ghi nhớ → sessionStorage (mất khi đóng tab) */
const read = (key: string) =>
  isBrowser() ? (localStorage.getItem(key) ?? sessionStorage.getItem(key)) : null;

/** Lần refresh token sau giữ nguyên nơi lưu cũ */
const isRemembered = () => isBrowser() && localStorage.getItem(REFRESH_TOKEN_KEY) !== null;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

const removeFrom = (storage: Storage) => {
  storage.removeItem(ACCESS_TOKEN_KEY);
  storage.removeItem(REFRESH_TOKEN_KEY);
};

export const tokenStorage = {
  /** Báo khi token được lưu/xóa, kể cả từ tab khác (sự kiện "storage") */
  subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  },

  isRemembered,

  getAccessToken: () => read(ACCESS_TOKEN_KEY),
  getRefreshToken: () => read(REFRESH_TOKEN_KEY),

  save(
    { accessToken, refreshToken }: Pick<TokenPair, "accessToken" | "refreshToken">,
    remember = isRemembered(),
  ) {
    const storage = remember ? localStorage : sessionStorage;
    // Ghi đè thẳng, không xóa trước: tab khác sẽ không thấy khoảnh khắc "mất token"
    removeFrom(remember ? sessionStorage : localStorage);
    storage.setItem(ACCESS_TOKEN_KEY, accessToken);
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    notify();
  },

  clear() {
    removeFrom(localStorage);
    removeFrom(sessionStorage);
    notify();
  },
};
