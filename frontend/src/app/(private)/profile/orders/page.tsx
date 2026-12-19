import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { routes } from "@/config/routes";
import { OrdersView } from "./_components/orders-view";

export const metadata: Metadata = { title: "Đơn hàng của tôi" };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function OrdersPage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: "Tài khoản", href: routes.profile }, { label: "Đơn hàng của tôi" }]} />
      <OrdersView />
    </>
  );
}
