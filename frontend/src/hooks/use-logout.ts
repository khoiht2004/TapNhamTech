import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useLogoutMutation } from "@/services/auth.service";
import { loggedOut } from "@/store/slices/auth.slice";
import { useAppDispatch } from "@/store/hooks";
import { tokenStorage } from "@/utils/token-storage";

export function useLogout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [logoutRequest, { isLoading }] = useLogoutMutation();

  const logout = async () => {
    try {
      await logoutRequest().unwrap();
    } catch {
      // Server lỗi vẫn đăng xuất phía client
    } finally {
      tokenStorage.clear();
      dispatch(loggedOut());
      toast.success("Đã đăng xuất");
      router.replace(routes.home);
    }
  };

  return { logout, isLoggingOut: isLoading };
}
