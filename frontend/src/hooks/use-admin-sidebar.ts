import { useSyncExternalStore } from "react";
import { createStorageSignal } from "@/utils/storage-signal";

const KEY = "admin-sidebar-collapsed";
/** Header và sidebar là 2 component riêng: dùng chung 1 store trên localStorage, nhớ lựa chọn khi tải lại trang */
const signal = createStorageSignal();

const getSnapshot = () => localStorage.getItem(KEY) === "1";

/** Thu gọn thanh bên admin (chỉ còn icon) trên màn hình từ 1024px */
export function useAdminSidebar() {
  // Server luôn render bản mở rộng để không lệch hydrate
  const collapsed = useSyncExternalStore(signal.subscribe, getSnapshot, () => false);

  const toggle = () => {
    localStorage.setItem(KEY, collapsed ? "0" : "1");
    signal.notify();
  };

  return { collapsed, toggle };
}
