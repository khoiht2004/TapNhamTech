import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAdminUsersQuery, useSetUserActiveMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminUser, UserGroup } from "@/types";

export function useUsers() {
  const { user: me } = useCurrentUser();
  const list = useListFilter<UserGroup>("all");
  const { data, isFetching, isError, refetch } = useGetAdminUsersQuery(
    { group: list.filter, search: list.search, page: list.page },
    { refetchOnMountOrArgChange: true },
  );
  const [setActive, { isLoading: isToggling }] = useSetUserActiveMutation();
  /** undefined = đóng form, null = thêm mới */
  const [editing, setEditing] = useState<AdminUser | null | undefined>(undefined);
  const [locking, setLocking] = useState<AdminUser | null>(null);

  const submitActive = async ({ id, email, isActive }: AdminUser) => {
    try {
      await setActive({ id, isActive: !isActive }).unwrap();
      toast.success(isActive ? `Đã khóa ${email}` : `Đã mở khóa ${email}`);
      setLocking(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái tài khoản"));
    }
  };

  return {
    list,
    data,
    isFetching,
    isError,
    retry: () => void refetch(),
    isMe: (user: AdminUser) => user.id === me?.id,
    /** Khóa thì hỏi lại vì người dùng bị đăng xuất ngay, mở khóa thì làm luôn */
    toggleActive: (user: AdminUser) => (user.isActive ? setLocking(user) : void submitActive(user)),
    isToggling,
    locking,
    confirmLock: () => locking && void submitActive(locking),
    cancelLock: () => setLocking(null),
    editing,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeForm: () => setEditing(undefined),
  };
}
