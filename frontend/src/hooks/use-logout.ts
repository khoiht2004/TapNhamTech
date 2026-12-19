import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { withTokenLock } from "@/lib/http";
import { useLogoutMutation } from "@/services/auth.service";
import { loggedOut } from "@/store/slices/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import { tokenStorage } from "@/utils/token-storage";

export function useLogout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [logoutRequest, { isLoading }] = useLogoutMutation();

  const logout = async () => {
    // Giữ khóa để không có lượt refresh nào chen vào và lưu lại token sau khi đăng xuất
    await withTokenLock(async () => {
      try {
        const refreshToken = tokenStorage.getRefreshToken();
        if (refreshToken) await logoutRequest({ refreshToken }).unwrap();
      } catch {
        // Server lỗi vẫn đăng xuất phía client
      } finally {
        tokenStorage.clear();
      }
    });
    dispatch(loggedOut());
    toast.success("Đã đăng xuất");
    router.replace(routes.home);
  };

  return { logout, isLoggingOut: isLoading };
}
