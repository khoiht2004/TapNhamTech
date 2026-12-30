"use client";

import { PlusIcon, ShieldCheckIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useRoles } from "../_hooks/use-roles";
import { RoleEditor } from "./role-editor";

export function RolesView() {
  const { roles, groups, isLoading, selected, isCreating, select } = useRoles();

  return (
    <AdminPage
      title="Vai trò & Phân quyền"
      actions={
        <Button className="h-11 px-4" onClick={() => select(null)} aria-pressed={isCreating}>
          <PlusIcon aria-hidden /> Thêm vai trò
        </Button>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        <Panel
          title={`Danh sách vai trò (${roles.length})`}
          description="Một nhân viên có nhiều vai trò thì được cộng dồn quyền"
        >
          {isLoading ? (
            <p className="text-on-surface-variant text-sm">Đang tải…</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {roles.map((role) => {
                const active = role.id === selected?.id;
                return (
                  <li key={role.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => select(role.id)}
                      className={cn(
                        "focus-visible:ring-ring/50 flex w-full cursor-pointer flex-col gap-1 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3",
                        active
                          ? "border-primary bg-surface-low ring-primary ring-1"
                          : "border-outline-variant hover:border-primary",
                      )}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "typo-title-sm flex items-center gap-1.5",
                            active && "text-primary",
                          )}
                        >
                          {role.isSystem && <ShieldCheckIcon className="size-4" aria-hidden />}
                          {role.name}
                        </span>
                        <span className="bg-surface-container typo-label-md rounded-full px-2 py-0.5 tabular-nums">
                          {role.memberCount} người
                        </span>
                      </span>
                      <span className="text-on-surface-variant text-xs">
                        {role.isSystem ? "Toàn quyền" : `${role.permissions.length} quyền`}
                        {role.description && ` · ${role.description}`}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        {groups.length > 0 && (
          <RoleEditor
            key={selected?.id ?? "new"}
            role={selected}
            groups={groups}
            onCreated={select}
          />
        )}
      </div>
    </AdminPage>
  );
}
