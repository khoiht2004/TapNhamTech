import type { Metadata } from "next";
import { CouponsView } from "./_components/coupons-view";

export const metadata: Metadata = { title: "Quản lý Coupon" };
export const instant = false;

export default function AdminCouponsPage() {
  return <CouponsView />;
}
