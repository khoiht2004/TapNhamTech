"use client";

import { createContext, type ReactNode } from "react";
import type { StoreInfo } from "@/types";

/** Thông tin cửa hàng server đã lấy sẵn. Đọc qua useStoreInfo(), không dùng trực tiếp */
export const StoreInfoContext = createContext<StoreInfo | null>(null);

export function StoreInfoProvider({ value, children }: { value: StoreInfo | null; children: ReactNode }) {
  return <StoreInfoContext value={value}>{children}</StoreInfoContext>;
}
