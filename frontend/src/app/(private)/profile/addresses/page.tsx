import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { routes } from "@/config/routes";
import { AddressBook } from "./_components/address-book";

export const metadata: Metadata = { title: "Sổ địa chỉ nhận hàng" };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function AddressesPage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: "Tài khoản", href: routes.profile }, { label: "Sổ địa chỉ nhận hàng" }]} />
      <AddressBook />
    </>
  );
}
