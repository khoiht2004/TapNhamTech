import { useState } from "react";
import { toast } from "sonner";
import { useGetBranchesQuery, useSetBranchActiveMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { StoreBranch } from "@/types";

export function useBranches() {
  const { data, isFetching, isError, refetch } = useGetBranchesQuery();
  const [setActive, { isLoading: isToggling }] = useSetBranchActiveMutation();
  /** undefined = đóng form, null = thêm mới */
  const [editing, setEditing] = useState<StoreBranch | null | undefined>(undefined);

  const toggleActive = async ({ id, name, isActive }: StoreBranch) => {
    try {
      await setActive({ id, isActive: !isActive }).unwrap();
      toast.success(isActive ? `Đã ẩn ${name}` : `Đã mở lại ${name}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái chi nhánh"));
    }
  };

  return {
    branches: data,
    isFetching,
    isError,
    retry: () => void refetch(),
    toggleActive,
    isToggling,
    editing,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeForm: () => setEditing(undefined),
  };
}
