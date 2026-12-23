"use client";

import { useAdminSidebar } from "@/hooks/use-admin-sidebar";
import { cn } from "@/lib/utils";
import { AdminNav } from "./admin-nav";

/** Thanh bên máy tính, thu gọn còn cột icon bằng nút ở thanh trên (AdminSidebarToggle) */
export function AdminSidebar() {
  const { collapsed } = useAdminSidebar();

  return (
    <aside
      id="admin-sidebar"
      className={cn(
        "border-outline-variant bg-surface-lowest sticky top-0 hidden h-svh shrink-0 border-r transition-[width] duration-200 motion-reduce:transition-none lg:block",
        collapsed ? "w-20" : "w-72",
      )}
    >
      <AdminNav collapsed={collapsed} />
    </aside>
  );
}
