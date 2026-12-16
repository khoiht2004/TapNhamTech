import { useAppSelector } from "@/store/hooks";

/** user = null khi chưa đăng nhập; isChecked = đã kiểm tra phiên xong */
export function useCurrentUser() {
  const { user, isChecked } = useAppSelector((state) => state.auth);
  return { user, isChecked, isLoggedIn: Boolean(user) };
}
