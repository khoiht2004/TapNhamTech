import type { ReactNode } from "react";
import { PrivateGuard } from "@/components/guards/private-guard";
import { RoleGuard } from "@/components/guards/role-guard";
import { AdminNav } from "./admin-nav";

/** Khung trang quản trị: thanh bên cố định + nội dung. Chỉ ADMIN và STAFF vào được */
export function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PrivateGuard>
      <RoleGuard roles={["ADMIN", "STAFF"]}>
        <a
          href="#noi-dung"
          className="sr-only z-50 rounded-lg bg-primary px-4 py-3 typo-label-lg text-on-primary focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Bỏ qua menu, tới nội dung chính
        </a>
        <div className="flex min-h-svh">
          <aside className="sticky top-0 hidden h-svh w-72 shrink-0 border-r border-outline-variant bg-surface-lowest lg:block">
            <AdminNav />
          </aside>
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
        </div>
      </RoleGuard>
    </PrivateGuard>
  );
}
