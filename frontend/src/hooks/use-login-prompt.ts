import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeLoginPrompt, openLoginPrompt } from "@/store/slices/login-prompt.slice";
import { tokenStorage } from "@/utils/token-storage";

/** Trả về hàm kiểm tra: đã đăng nhập → true, chưa → mở popup và trả false */
export function useRequireLogin() {
  const dispatch = useAppDispatch();
  return (redirect: string | null = null) => {
    // Đọc token thay vì user: vừa tải trang, /auth/me chưa về thì vẫn là người đã đăng nhập
    if (tokenStorage.getAccessToken()) return true;
    dispatch(openLoginPrompt(redirect));
    return false;
  };
}

/** Dùng cho popup đặt ở layout */
export function useLoginPrompt() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isOpen, redirect } = useAppSelector((state) => state.loginPrompt);

  const close = () => {
    dispatch(closeLoginPrompt());
  };
  const goToLogin = () => {
    close();
    const back = redirect ?? `${window.location.pathname}${window.location.search}`;
    router.push(`${routes.login}?redirect=${encodeURIComponent(back)}`);
  };
  const goToRegister = () => {
    close();
    router.push(routes.register);
  };

  return { isOpen, close, goToLogin, goToRegister };
}
