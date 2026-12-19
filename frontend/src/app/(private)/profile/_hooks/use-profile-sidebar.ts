import { skipToken } from "@reduxjs/toolkit/query/react";
import { usePathname } from "next/navigation";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useLogout } from "@/hooks/use-logout";
import { useGetOrdersQuery } from "@/services/order.service";

export function useProfileSidebar() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const { logout, isLoggingOut } = useLogout();
  // Chỉ cần tổng số đơn cho nhãn trên menu
  const { data } = useGetOrdersQuery(user ? { userId: user.id, params: { limit: 1 } } : skipToken);

  return { pathname, user, orderCount: data?.counts.all ?? 0, logout, isLoggingOut };
}
