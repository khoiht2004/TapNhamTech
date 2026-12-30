import type { Permission } from "@/types";
import { useCurrentUser } from "./use-current-user";

/**
 * can("a", "b") = có ít nhất 1 quyền. Chỉ để ẩn/khóa giao diện, backend vẫn kiểm tra ở từng API.
 * ownsStore(id): có quyền mọi chi nhánh (allStoresPermission) hoặc được gán chi nhánh đó
 */
export function useCan() {
  const { user } = useCurrentUser();
  const owned = user?.permissions ?? [];
  const can = (...permissions: Permission[]) => permissions.some((p) => owned.includes(p));
  const ownsStore = (storeId: string, allStoresPermission: Permission) =>
    can(allStoresPermission) || Boolean(user?.stores.some((s) => s.id === storeId));
  return { can, ownsStore };
}
