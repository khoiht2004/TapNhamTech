import { useSyncExternalStore } from "react";

const KEY = "admin-sidebar-collapsed";
const listeners = new Set<() => void>();

/** Header và sidebar là 2 component riêng: dùng chung 1 store trên localStorage, nhớ lựa chọn khi tải lại trang */
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

const getSnapshot = () => localStorage.getItem(KEY) === "1";

/** Thu gọn thanh bên admin (chỉ còn icon) trên màn hình từ 1024px */
export function useAdminSidebar() {
  // Server luôn render bản mở rộng để không lệch hydrate
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, () => false);

  const toggle = () => {
    localStorage.setItem(KEY, collapsed ? "0" : "1");
    listeners.forEach((listener) => listener());
  };

  return { collapsed, toggle };
}
