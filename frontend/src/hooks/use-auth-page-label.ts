import { usePathname } from "next/navigation";
import { routes } from "@/config/routes";

const LABELS: Record<string, string> = {
  [routes.login]: "Đăng nhập",
  [routes.register]: "Đăng ký tài khoản",
  [routes.verifyEmail]: "Xác thực email",
};

/** Tên trang auth hiện tại, dùng cho breadcrumb ở AuthHeader */
export function useAuthPageLabel() {
  return LABELS[usePathname()] ?? "Tài khoản";
}
