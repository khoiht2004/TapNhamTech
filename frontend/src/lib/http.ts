import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "@/config/env";
import type { ApiSuccess, TokenPair } from "@/types";
import { tokenStorage } from "@/utils/token-storage";

/**
 * Axios instance dùng chung cho toàn app.
 * RTK Query gọi API qua instance này (services/base-query.ts),
 * nên interceptor ở đây áp dụng cho mọi request.
 */
export const http = axios.create({
  baseURL: env.apiUrl,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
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

async function refreshAccessToken() {
  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) throw new Error("No refresh token");

  // Dùng axios gốc (không qua interceptor) để tránh vòng lặp 401 → refresh → 401
  const { data } = await axios.post<ApiSuccess<TokenPair>>(`${env.apiUrl}${REFRESH_URL}`, {
    refreshToken,
  });
  tokenStorage.save(data.data);
  return data.data.accessToken;
}

/** Được gọi khi refresh thất bại (store đăng ký callback, tránh import vòng) */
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
    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${newToken}`;
      return http(original);
    } catch (refreshError) {
      tokenStorage.clear();
      onSessionExpired?.();
      return Promise.reject(refreshError);
    }
  },
);
