import { usePathname } from "next/navigation";
import { ADMIN_NAV } from "@/config/admin-nav";
import { routes } from "@/config/routes";
import { useCan } from "./use-can";
import { useCurrentUser } from "./use-current-user";

export function useAdminNav() {
  const pathname = usePathname();
  const { user } = useCurrentUser();
  const { can } = useCan();

  const groups = ADMIN_NAV.map((group) => ({
    ...group,
    items: group.items
      .filter((item) => can(...item.permissions))
      .map((item) => ({
        ...item,
        isActive:
          pathname === item.href ||
          (item.href !== routes.admin && pathname.startsWith(`${item.href}/`)),
      })),
  })).filter((group) => group.items.length > 0);

  return { user, groups };
}
