import {
  MapPinIcon,
  TicketPercentIcon,
  TruckIcon,
  UserCogIcon,
  WrenchIcon,
  type LucideIcon,
} from "lucide-react";
import { routes } from "@/config/routes";

export type AccountMenuLink = { label: string; icon: LucideIcon; href?: string };

/** href = undefined → trang chưa làm, hiện item disabled kèm nhãn "Sắp có" */
export const ACCOUNT_MENU_LINKS: AccountMenuLink[] = [
  { label: "Hồ sơ & Bảo mật", icon: UserCogIcon, href: routes.profile },
  { label: "Đơn hàng của tôi", icon: TruckIcon, href: routes.profileOrders },
  { label: "Kho coupon của tôi", icon: TicketPercentIcon, href: routes.profileCoupons },
  { label: "Sổ địa chỉ nhận hàng", icon: MapPinIcon, href: routes.profileAddresses },
  { label: "Tra cứu bảo hành", icon: WrenchIcon },
];
