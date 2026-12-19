import { skipToken } from "@reduxjs/toolkit/query/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import {
  useDeleteAddressMutation,
  useGetAddressesQuery,
  useSetDefaultAddressMutation,
} from "@/services/address.service";
import { getErrorMessage } from "@/services/base-query";
import type { Address } from "@/types";

/** null = đóng form, "new" = thêm mới, còn lại = đang sửa địa chỉ đó */
type Editing = null | "new" | Address;

export function useAddressBook() {
  const { user } = useCurrentUser();
  const { data: addresses, isLoading, isError, refetch } = useGetAddressesQuery(user?.id ?? skipToken);
  const [setDefaultRequest, { isLoading: isSettingDefault }] = useSetDefaultAddressMutation();
  const [deleteRequest, { isLoading: isDeleting }] = useDeleteAddressMutation();
  const [editing, setEditing] = useState<Editing>(null);
  const [deleting, setDeleting] = useState<Address | null>(null);

  const setDefault = async (id: string) => {
    try {
      await setDefaultRequest(id).unwrap();
      toast.success("Đã đổi địa chỉ mặc định");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được địa chỉ mặc định"));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    try {
      await deleteRequest(deleting.id).unwrap();
      // Đang mở form sửa đúng địa chỉ vừa xóa thì đóng luôn
      if (editing !== "new" && editing?.id === deleting.id) setEditing(null);
      setDeleting(null);
      toast.success("Đã xóa địa chỉ");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không xóa được địa chỉ"));
    }
  };

  return {
    addresses: addresses ?? [],
    isLoading,
    isError,
    retry: () => void refetch(),
    editing,
    startAdding: () => setEditing("new"),
    startEditing: (address: Address) => setEditing(address),
    closeForm: () => setEditing(null),
    setDefault,
    isSettingDefault,
    deleting,
    askDelete: setDeleting,
    cancelDelete: () => setDeleting(null),
    confirmDelete,
    isDeleting,
  };
}
