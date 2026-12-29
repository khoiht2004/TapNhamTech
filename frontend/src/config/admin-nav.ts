import {
  HistoryIcon,
  LandmarkIcon,
  ListChecksIcon,
  LayoutDashboardIcon,
  PackageIcon,
  ReceiptTextIcon,
  ScanSearchIcon,
  ShieldCheckIcon,
  StoreIcon,
  TicketPercentIcon,
  Undo2Icon,
  UsersIcon,
  ZapIcon,
  type LucideIcon,
} from "lucide-react";
import { routes } from "./routes";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Trang mới có giao diện, chưa có chức năng thật */
  comingSoon?: boolean;
};

export type AdminNavGroup = {
  label: string;
  /** true = nhân viên (STAFF) không thấy nhóm này, API cũng chặn */
  adminOnly?: boolean;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      { label: "Tổng quan", href: routes.admin, icon: LayoutDashboardIcon },
      {
        label: "Đơn hàng & Thống kê",
        href: routes.adminOrders,
        icon: ReceiptTextIcon,
      },
    ],
  },
  {
    label: "Sản phẩm & Khuyến mãi",
    items: [
      {
        label: "Tra cứu nhanh",
        href: routes.adminQuickLookup,
        icon: ScanSearchIcon,
      },
      {
        label: "Sản phẩm & Danh mục",
        href: routes.adminProducts,
        icon: PackageIcon,
      },
      { label: "Flash Sale", href: routes.adminFlashSales, icon: ZapIcon },
      { label: "Quản lý Coupon", href: routes.adminCoupons, icon: TicketPercentIcon },
    ],
  },
  {
    label: "Cửa hàng",
    adminOnly: true,
    items: [
      { label: "Thông tin cửa hàng", href: routes.adminStore, icon: StoreIcon },
      { label: "Ngân hàng CK", href: routes.adminBank, icon: LandmarkIcon },
      { label: "Hoàn tiền", href: routes.adminRefunds, icon: Undo2Icon },
    ],
  },
  {
    label: "Hệ thống",
    adminOnly: true,
    items: [
      { label: "Quản lý người dùng", href: routes.adminUsers, icon: UsersIcon },
      { label: "Nhật ký thao tác", href: routes.adminAuditLogs, icon: HistoryIcon },
      { label: "Hàng đợi (Queue)", href: routes.adminQueues, icon: ListChecksIcon },
      {
        label: "Vai trò & Phân quyền",
        href: routes.adminRoles,
        icon: ShieldCheckIcon,
        comingSoon: true,
      },
    ],
  },
];
