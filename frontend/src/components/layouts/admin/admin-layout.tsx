import type { ReactNode } from "react";
import { PrivateGuard } from "@/components/guards/private-guard";
import { RoleGuard } from "@/components/guards/role-guard";
import { AdminSidebar } from "./admin-sidebar";

/** Khung trang quản trị: thanh bên cố định + nội dung. Chỉ ADMIN và STAFF vào được */
export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PrivateGuard>
      <RoleGuard roles={["ADMIN", "STAFF"]}>
        <a
          href="#noi-dung"
          className="bg-primary typo-label-lg text-on-primary sr-only z-50 rounded-lg px-4 py-3 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Bỏ qua menu, tới nội dung chính
        </a>
        <div className="flex min-h-svh">
          <AdminSidebar />
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
      </RoleGuard>
    </PrivateGuard>
  );
}
