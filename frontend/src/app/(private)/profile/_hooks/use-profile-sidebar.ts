import { skipToken } from "@reduxjs/toolkit/query/react";
import { usePathname } from "next/navigation";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLogout } from "@/hooks/use-logout";
import { useGetMyCouponsQuery } from "@/services/coupon.service";
import { useGetOrdersQuery } from "@/services/order.service";

export function useProfileSidebar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();
  // Chỉ cần tổng số đơn cho nhãn trên menu
  const { data } = useGetOrdersQuery(user ? { userId: user.id, params: { limit: 1 } } : skipToken);

  const { data: coupons } = useGetMyCouponsQuery(user?.id ?? skipToken);

  /** Số hiện cạnh từng mục menu */
  const counts: Record<string, number> = {
    [routes.profileOrders]: data?.counts.all ?? 0,
    [routes.profileCoupons]: coupons?.usable.length ?? 0,
  };

  return { pathname, user, counts, logout, isLoggingOut };
}
