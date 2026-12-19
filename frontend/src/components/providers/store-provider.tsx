"use client";

import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { setSessionExpiredHandler } from "@/lib/http";
import { loggedOut } from "@/store/slices/auth.slice";
import { makeStore } from "@/store/store";

/**
 * Store tạo 1 lần ở cấp module, KHÔNG tạo trong lúc render.
 *
 * Lý do: redux gọi Math.random() khi khởi tạo store, mà với cacheComponents
 * Next.js cấm giá trị không ổn định trong lúc render Client Component
 * (lỗi "blocking-prerender-random-client").
 *
 * ⚠️ Ràng buộc: trên server, store này dùng chung cho mọi request. Vì vậy
 * KHÔNG được fetch/dispatch dữ liệu riêng của user trong lúc render trên server.
 * Hiện tại an toàn vì auth chỉ chạy ở browser (token nằm trong localStorage).
 */
const store = makeStore();

/**
 * State lúc render HTML trên server, dùng cho lần hydrate đầu.
 * Thiếu nó: /auth/me trả về trước khi trang hydrate xong → HTML (chưa đăng nhập)
 * lệch với store (đã đăng nhập) → React kẹt, trang quay spinner mãi.
 */
const serverState = store.getState();

// Refresh token thất bại (trong axios interceptor) → reset state đăng nhập
setSessionExpiredHandler(() => store.dispatch(loggedOut()));

export function StoreProvider({ children }: { children: ReactNode }) {
  return <Provider store={store} serverState={serverState}>{children}</Provider>;
}
