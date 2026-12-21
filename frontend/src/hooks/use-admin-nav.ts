import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/config/admin-nav";
import { routes } from "@/config/routes";
import { useCurrentUser } from "./use-current-user";

export function useAdminNav() {
  const pathname = usePathname();
  const { user } = useCurrentUser();

  const groups = ADMIN_NAV.filter((group) => !group.adminOnly || user?.role === "ADMIN").map(
    (group) => ({
      ...group,
      items: group.items.map((item) => ({
        ...item,
        isActive:
          pathname === item.href ||
          (item.href !== routes.admin && pathname.startsWith(`${item.href}/`)),
      })),
    }),
  );

  return { user, groups };
}
