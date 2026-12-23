"use client";

import { PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminSidebar } from "@/hooks/use-admin-sidebar";

/** Chỉ hiện từ 1024px; dưới mức đó dùng AdminMobileNav */
export function AdminSidebarToggle() {
  const { collapsed, toggle } = useAdminSidebar();
  const label = collapsed ? "Mở rộng menu quản trị" : "Thu gọn menu quản trị";

  return (
    <Button
      variant="outline"
      className="hidden size-11 shrink-0 lg:inline-flex"
      aria-label={label}
      title={label}
      aria-controls="admin-sidebar"
      aria-expanded={!collapsed}
      onClick={toggle}
    >
      {collapsed ? (
        <PanelLeftOpenIcon className="size-5" aria-hidden />
      ) : (
        <PanelLeftCloseIcon className="size-5" aria-hidden />
      )}
    </Button>
  );
}
