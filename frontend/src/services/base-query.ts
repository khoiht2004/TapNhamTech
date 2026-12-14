import type { BaseQueryFn } from "@reduxjs/toolkit/query/react";
import { isAxiosError, type AxiosRequestConfig } from "axios";
import { http } from "@/lib/http";
import type { ApiSuccess } from "@/types";

/** Tham số endpoint: string (GET url) hoặc object giống fetchBaseQuery cũ */
export type AxiosQueryArgs =
  | string
  | {
      url: string;
      method?: AxiosRequestConfig["method"];
      body?: unknown;
      params?: AxiosRequestConfig["params"];
      headers?: AxiosRequestConfig["headers"];
    };

/** Lỗi trả về cho component: cùng shape { status, data } như fetchBaseQuery */
export type AxiosQueryError = {
  status: number | "NETWORK_ERROR";
  data: { message?: string } | undefined;
};

/**
 * RTK Query baseQuery chạy trên axios.
 * Refresh token, gắn header... đã nằm trong interceptor của lib/http.ts.
 */
export const axiosBaseQuery: BaseQueryFn<AxiosQueryArgs, unknown, AxiosQueryError> = async (
  args,
  { signal },
) => {
  const { url, method = "GET", body, params, headers } =
    typeof args === "string" ? { url: args } : args;

  try {
    const response = await http.request({ url, method, data: body, params, headers, signal });
    return { data: response.data };
  } catch (error) {
    if (isAxiosError(error)) {
      return {
        error: {
          status: error.response?.status ?? "NETWORK_ERROR",
          data: error.response?.data as AxiosQueryError["data"],
        },
      };
    }
    return { error: { status: "NETWORK_ERROR", data: { message: String(error) } } };
  }
};

/** Bóc lớp { status, data } của backend để component nhận thẳng data */
export const unwrapData = <T>(response: ApiSuccess<T>) => response.data;

/** Lấy message lỗi từ response backend, dùng cho toast */
export function getErrorMessage(error: unknown, fallback = "Có lỗi xảy ra") {
  if (error && typeof error === "object" && "data" in error) {
    const data = (error as { data?: { message?: unknown } }).data;
    if (typeof data?.message === "string") return data.message;
  }
  return fallback;
}
