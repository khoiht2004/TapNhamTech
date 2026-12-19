import type { Metadata } from "next";
import { PageBreadcrumb } from "@/components/common/page-breadcrumb";
import { ProfileView } from "./_components/profile-view";

export const metadata: Metadata = { title: "Hồ sơ & Bảo mật" };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function ProfilePage() {
  return (
    <>
      <PageBreadcrumb items={[{ label: "Hồ sơ & Bảo mật" }]} />
      <ProfileView />
    </>
  );
}
