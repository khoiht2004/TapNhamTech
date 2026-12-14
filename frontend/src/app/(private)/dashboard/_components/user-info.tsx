"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useLogoutMutation } from "@/services/auth.service";
import { useAppSelector } from "@/store/hooks";
import { tokenStorage } from "@/utils/token-storage";

export function UserInfo() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const [logout, { isLoading }] = useLogoutMutation();

  const onLogout = async () => {
    try {
      await logout().unwrap();
    } finally {
      // Logout phía server lỗi thì vẫn xóa token ở client
      tokenStorage.clear();
      toast.success("Đã đăng xuất");
      router.replace(routes.login);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <p>
        Xin chào, <strong>{user?.name ?? user?.email}</strong>
      </p>
      <Button variant="outline" className="w-fit" onClick={onLogout} disabled={isLoading}>
        Đăng xuất
      </Button>
    </div>
  );
}
