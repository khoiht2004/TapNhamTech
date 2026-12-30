import { useState } from "react";
import {
  useGetPermissionGroupsQuery,
  useGetStaffRolesQuery,
} from "@/services/admin-system.service";

/** Danh sách vai trò + vai trò đang chọn. selectedId null = đang tạo vai trò mới */
export function useRoles() {
  const { data: roles = [], isLoading } = useGetStaffRolesQuery();
  const { data: groups = [] } = useGetPermissionGroupsQuery();
  const [pickedId, select] = useState<string | null | undefined>(undefined);
  // Chưa chọn gì (hoặc vai trò vừa chọn không còn): mở vai trò đầu tiên không phải hệ thống
  const fallback = roles.find((r) => !r.isSystem)?.id ?? roles[0]?.id ?? null;
  const selectedId = pickedId === undefined ? fallback : pickedId;
  const selected = roles.find((r) => r.id === selectedId) ?? null;

  return { roles, groups, isLoading, selected, isCreating: selectedId === null, select };
}
