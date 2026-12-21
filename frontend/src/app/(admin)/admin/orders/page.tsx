import type { Metadata } from "next";
import { OrdersView } from "./_components/orders-view";

export const metadata: Metadata = { title: "Đơn hàng & Thống kê" };
export const instant = false;

export default function AdminOrdersPage() {
  return <OrdersView />;
}
