"use client";

import { AdminPage } from "@/components/admin/admin-page";
import { ComingSoonNotice, ComingSoonTag } from "@/components/admin/coming-soon-notice";
import { Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL } from "@/config/admin-status";
import { cn } from "@/lib/utils";
import { useRoles } from "../_hooks/use-roles";
import { PermissionMatrix } from "./permission-matrix";

export function RolesView() {
  const { roles, selected, select } = useRoles();

  return (
    <AdminPage title="Vai trò & Phân quyền">
      <ComingSoonNotice title="Phân quyền tùy chỉnh đang được phát triển">
        Bảng dưới là quyền thật đang áp dụng cho 3 vai trò có sẵn, hiện chỉ xem được. Đổi vai trò của một người ở trang
        Quản lý người dùng.
      </ComingSoonNotice>

      <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Panel title={`Danh sách vai trò (${roles.length})`}>
          <ul className="flex flex-col gap-2">
            {roles.map(({ role, description, count }) => (
              <li key={role}>
                <button
                  type="button"
                  aria-pressed={role === selected}
                  onClick={() => select(role)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col gap-1 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    role === selected
                      ? "border-primary bg-surface-low ring-1 ring-primary"
                      : "border-outline-variant hover:border-primary",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className={cn("typo-title-sm", role === selected && "text-primary")}>{ROLE_LABEL[role]}</span>
                    {count !== undefined && (
                      <span className="rounded-full bg-surface-container px-2 py-0.5 typo-label-md tabular-nums">
                        {count} người
                      </span>
                    )}
                  </span>
                  <span className="text-xs text-on-surface-variant">{description}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel
          title={`Quyền của ${ROLE_LABEL[selected]}`}
          description="Quyền được kiểm tra ở máy chủ, không chỉ ẩn trên giao diện"
          flush
          actions={
            <div className="flex items-center gap-2">
              <ComingSoonTag />
              <Button className="h-11 px-4" disabled>
                Lưu phân quyền
              </Button>
            </div>
          }
        >
          <PermissionMatrix role={selected} />
        </Panel>
      </div>
    </AdminPage>
  );
}
