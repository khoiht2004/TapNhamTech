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
  CpuAi,
} from "lucide-react";
import type { Permission } from "@/types";
import { routes } from "./routes";

export type AdminNavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Có ít nhất 1 quyền mới thấy mục và vào được trang (API cũng chặn) */
  permissions: Permission[];
  /** Trang mới có giao diện, chưa có chức năng thật */
  comingSoon?: boolean;
};

export type AdminNavGroup = {
  label: string;
  items: AdminNavItem[];
};

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "Tổng quan",
    items: [
      {
        label: "Tổng quan",
        href: routes.admin,
        icon: LayoutDashboardIcon,
        permissions: ["dashboard.view"],
      },
      {
        label: "Đơn hàng & Thống kê",
        href: routes.adminOrders,
        icon: ReceiptTextIcon,
        permissions: ["order.view"],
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
        permissions: ["product.view"],
      },
      {
        label: "Sản phẩm & Danh mục",
        href: routes.adminProducts,
        icon: PackageIcon,
        permissions: ["product.view", "category.manage"],
      },
      {
        label: "Flash Sale",
        href: routes.adminFlashSales,
        icon: ZapIcon,
        permissions: ["flash_sale.manage"],
      },
      {
        label: "Quản lý Coupon",
        href: routes.adminCoupons,
        icon: TicketPercentIcon,
        permissions: ["coupon.manage"],
      },
    ],
  },
  {
    label: "Cửa hàng",
    items: [
      {
        label: "Thông tin cửa hàng",
        href: routes.adminStore,
        icon: StoreIcon,
        permissions: ["store.manage"],
      },
      {
        label: "Ngân hàng CK",
        href: routes.adminBank,
        icon: LandmarkIcon,
        permissions: ["payment.manage"],
      },
      {
        label: "Hoàn tiền",
        href: routes.adminRefunds,
        icon: Undo2Icon,
        permissions: ["payment.manage"],
      },
    ],
  },
  {
    label: "Hệ thống",
    items: [
      {
        label: "Quản lý người dùng",
        href: routes.adminUsers,
        icon: UsersIcon,
        permissions: ["user.view", "user.manage"],
      },
      {
        label: "Cài đặt chatbot",
        href: routes.adminChatbot,
        icon: CpuAi,
        // Lưu tạm permission khi nào làm sẽ đổi
        permissions: ["dashboard.view"],
        comingSoon: true,
      },
      {
        label: "Nhật ký thao tác",
        href: routes.adminAuditLogs,
        icon: HistoryIcon,
        permissions: ["audit.view"],
      },
      {
        label: "Hàng đợi (Queue)",
        href: routes.adminQueues,
        icon: ListChecksIcon,
        permissions: ["queue.manage"],
      },
      {
        label: "Vai trò & Phân quyền",
        href: routes.adminRoles,
        icon: ShieldCheckIcon,
        permissions: ["role.manage"],
      },
    ],
  },
];

const navItems = ADMIN_NAV.flatMap((g) => g.items);

/** Mục menu ứng với đường dẫn (khớp dài nhất), để chặn trang theo quyền của mục đó */
export function findNavItem(pathname: string) {
  return navItems
    .filter(
      (i) => pathname === i.href || (i.href !== routes.admin && pathname.startsWith(`${i.href}/`)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0];
}
