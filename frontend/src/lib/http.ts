import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/config/env";
import type { ApiSuccess, TokenPair } from "@/types";
import { tokenStorage } from "@/utils/token-storage";

const TIMEOUT_MS = 15_000;

/**
 * Axios instance dùng chung cho toàn app.
 * RTK Query gọi API qua instance này (services/base-query.ts),
 * nên interceptor ở đây áp dụng cho mọi request.
 */
export const http = axios.create({
  baseURL: env.apiUrl,
  headers: { "Content-Type": "application/json" },
  timeout: TIMEOUT_MS,
});

// ─── Request ────

http.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Response ───

type RetryableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const REFRESH_URL = "/auth/refresh-token";

/**
 * Promise refresh dùng chung: nhiều request cùng dính 401 một lúc
 * thì chỉ gọi refresh đúng 1 lần, các request còn lại chờ kết quả.
 * (Thay cho isRefreshing + failedQueue trong httpRequest.js của Base_FE)
 */
let refreshPromise: Promise<string> | null = null;

/**
 * Khóa dùng chung giữa các tab. Refresh token chỉ dùng được 1 lần,
 * nên 2 tab cùng refresh (hoặc refresh đè lên logout) sẽ làm hỏng phiên.
 * Web Locks chỉ có trên HTTPS/localhost → không có thì chạy thẳng.
 */
export async function withTokenLock<T>(task: () => Promise<T>): Promise<T> {
  return navigator.locks ? await navigator.locks.request("auth-token", task) : await task();
}

async function requestNewToken(staleToken: string | null) {
  // Trong lúc chờ khóa, tab/request khác đã refresh xong → dùng luôn token đó
  const currentToken = tokenStorage.getAccessToken();
  if (currentToken && currentToken !== staleToken) return currentToken;

  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  // Dùng axios gốc (không qua interceptor) để tránh vòng lặp 401 → refresh → 401
  // → phải tự đặt timeout, nếu không server treo sẽ giữ khóa token mãi
  const { data } = await axios.post<ApiSuccess<TokenPair>>(
    `${env.apiUrl}${REFRESH_URL}`,
    { refreshToken },
    { timeout: TIMEOUT_MS },
  );
  tokenStorage.save(data.data);
  return data.data.accessToken;
}

/** Lấy access token mới thay cho staleToken. Chỉ xóa phiên khi server từ chối refresh token. */
export function refreshAccessToken(staleToken: string | null) {
  refreshPromise ??= withTokenLock(async () => {
    try {
      return await requestNewToken(staleToken);
    } catch (error) {
      // Mất mạng, server 5xx, 429... thì giữ token để thử lại, không đá user ra
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        tokenStorage.clear();
        onSessionExpired?.();
      }
      throw error;
    }
  }).finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

/** Được gọi khi refresh token bị từ chối (store đăng ký callback, tránh import vòng) */
let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableConfig | undefined;

    const shouldRefresh =
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes(REFRESH_URL) &&
      Boolean(tokenStorage.getRefreshToken());

    if (!shouldRefresh) return Promise.reject(error);

    original._retry = true;
    const staleToken = String(original.headers.Authorization ?? "").replace("Bearer ", "");
    const newToken = await refreshAccessToken(staleToken);
    original.headers.Authorization = `Bearer ${newToken}`;
    return http(original);
  },
);
