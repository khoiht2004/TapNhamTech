import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { routes } from "@/config/routes";
import { CouponsView } from "./_components/coupons-view";

export const metadata: Metadata = { title: "Kho coupon của tôi" };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function CouponsPage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: "Tài khoản", href: routes.profile }, { label: "Kho coupon của tôi" }]} />
      <CouponsView />
    </>
  );
}
