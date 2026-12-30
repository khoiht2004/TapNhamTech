"use client";

import { Panel } from "@/components/admin/panel";
import { CheckboxListField } from "@/components/form/checkbox-list-field";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import type { PermissionGroup, StaffRole } from "@/types";
import { useRoleForm } from "../_hooks/use-role-form";

type RoleEditorProps = {
  /** null = tạo mới */
  role: StaffRole | null;
  groups: PermissionGroup[];
  onCreated: (id: string) => void;
};

/** Gắn key={role?.id ?? "new"} để mỗi vai trò là 1 form mới */
export function RoleEditor({ role, groups, onCreated }: RoleEditorProps) {
  const { form, onSubmit, isSaving } = useRoleForm(role, groups, onCreated);
  const { register, control, formState } = form;
  const locked = Boolean(role?.isSystem);

  return (
    <form onSubmit={onSubmit} noValidate>
      <Panel
        title={role ? `Vai trò "${role.name}"` : "Vai trò mới"}
        description="Quyền được kiểm tra ở máy chủ, không chỉ ẩn trên giao diện"
        actions={
          !locked && (
            <SubmitButton isLoading={isSaving} className="w-auto px-5">
              {role ? "Lưu phân quyền" : "Tạo vai trò"}
            </SubmitButton>
          )
        }
      >
        <div className="flex flex-col gap-6">
          {locked && (
            <p className="bg-surface-container text-on-surface-variant rounded-lg p-3 text-sm">
              Vai trò hệ thống, không sửa được: tài khoản loại Quản trị viên luôn có mọi quyền bên
              dưới.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label="Tên vai trò *"
              autoComplete="off"
              disabled={locked}
              error={formState.errors.name?.message}
              {...register("name")}
            />
            <FormField
              label="Mô tả"
              autoComplete="off"
              disabled={locked}
              error={formState.errors.description?.message}
              {...register("description")}
            />
          </div>
          {groups.map((g, i) => (
            <CheckboxListField
              key={g.group}
              control={control}
              name="permissions"
              legend={g.group}
              disabled={locked}
              // Lỗi "chọn ít nhất 1 quyền" chỉ hiện 1 lần, ở nhóm cuối
              hideError={i < groups.length - 1}
              options={g.items.map((item) => ({ value: item.key, label: item.label }))}
            />
          ))}
        </div>
      </Panel>
    </form>
  );
}
