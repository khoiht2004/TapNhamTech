/**
 * Kênh báo thay đổi cho dữ liệu trong Web Storage, dùng với useSyncExternalStore.
 * Tab hiện tại tự gọi notify(); tab khác nhận qua sự kiện "storage" của trình duyệt.
 */
export function createStorageSignal() {
  const listeners = new Set<() => void>();
  return {
    subscribe(listener: () => void) {
      listeners.add(listener);
      window.addEventListener("storage", listener);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
      };
    },
    notify: () => listeners.forEach((listener) => listener()),
  };
}
