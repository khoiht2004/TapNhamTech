import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersView } from "./_components/orders-view";

export const metadata: Metadata = { title: "Đơn hàng & Thống kê" };
export const instant = false;

export default function AdminOrdersPage() {
  return (
    <Suspense>
      <OrdersView />
    </Suspense>
  );
}
