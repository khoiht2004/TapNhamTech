import type { ReactNode } from "react";
import { ProfileSidebar } from "./_components/profile-sidebar";

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[264px_minmax(0,1fr)] lg:gap-8">
      <ProfileSidebar />
      <div className="flex min-w-0 flex-col gap-6">{children}</div>
    </div>
  );
}
