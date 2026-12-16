import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false khi render trên server và ở lần hydrate đầu, true sau đó.
 * Dùng để chặn state chỉ có ở client (auth, localStorage...) lọt vào lần hydrate đầu.
 */
export function useIsHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
