import { cacheLife } from "next/cache";
import { env } from "@/config/env";
import type { StoreInfo } from "@/types";

/**
 * Lấy thông tin cửa hàng trên server, cho metadata và lần render đầu (client vẫn gọi lại qua RTK Query).
 * Backend lỗi thì trả null để trang vẫn chạy bằng giá trị dự phòng trong constants.
 */
export async function getStoreInfo(): Promise<StoreInfo | null> {
  "use cache";
  cacheLife("minutes");

  try {
    const response = await fetch(`${env.apiUrl}/store/info`, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return null;
    const { data } = (await response.json()) as { data: StoreInfo };
    return data;
  } catch {
    return null;
  }
}
