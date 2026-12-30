"use client";

import { useWatch } from "react-hook-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { CheckboxListField } from "@/components/form/checkbox-list-field";
import { FormField } from "@/components/form/form-field";
import { PasswordField } from "@/components/form/password-field";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGetBranchesQuery, useGetStaffRolesQuery } from "@/services/admin-system.service";
import type { AdminUser } from "@/types";
import { useUserForm } from "../_hooks/use-user-form";

type UserFormDialogProps = {
  /** null = thêm mới */
  user: AdminUser | null;
  /** Không tự đổi vai trò của chính mình */
  isMe: boolean;
  onClose: () => void;
};

export function UserFormDialog({ user, isMe, onClose }: UserFormDialogProps) {
  const { form, onSubmit, isSaving } = useUserForm(user, onClose);
  const { register, control, formState } = form;
  const { errors } = formState;
  const { user: me } = useCurrentUser();
  const roleIds = useWatch({ control, name: "roleIds" });
  const { data: roles = [] } = useGetStaffRolesQuery();
  const { data: branches = [] } = useGetBranchesQuery();
  const meIsAdmin = me?.accountType === "ADMIN";
  // Chỉ tài khoản Quản trị mới sửa vai trò của tài khoản Quản trị (backend cũng chặn)
  const lockRoles = isMe || (!meIsAdmin && user?.accountType === "ADMIN");

  return (
    <FormDialog
      title={user ? "Sửa tài khoản" : "Thêm tài khoản"}
      description={user ? user.email : "Tài khoản dùng được ngay, không cần xác thực email."}
      submitLabel={user ? "Lưu thay đổi" : "Thêm tài khoản"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField
        label="Họ và tên *"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <div className="flex gap-4">
        {!user && (
          <FormField
            label="Email *"
            type="email"
            autoComplete="off"
            error={errors.email?.message}
            {...register("email")}
          />
        )}
        <FormField
          label="Số điện thoại *"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          error={errors.phone?.message}
          {...register("phone")}
        />
      </div>
      {!user && (
        <PasswordField
          label="Mật khẩu tạm thời * (gửi cho người dùng để họ tự đổi)"
          autoComplete="new-password"
          error={errors.password?.message}
          {...register("password")}
        />
      )}
      <CheckboxListField
        control={control}
        name="roleIds"
        legend="Vai trò (không chọn = Khách hàng)"
        disabled={lockRoles}
        options={roles
          // Người không phải Quản trị không cấp được vai trò Quản trị viên
          .filter((r) => !r.isSystem || meIsAdmin || user?.accountType === "ADMIN")
          .map((r) => ({
            value: r.id,
            label: r.name,
            description: r.isSystem
              ? "Toàn quyền"
              : (r.description ?? `${r.permissions.length} quyền`),
          }))}
        emptyText="Chưa có vai trò nào, tạo ở trang Vai trò & Phân quyền"
      />
      {roleIds.length > 0 && (
        <CheckboxListField
          control={control}
          name="storeIds"
          legend="Chi nhánh làm việc"
          disabled={lockRoles}
          options={branches.map((b) => ({
            value: b.id,
            label: b.name,
            description: b.isActive ? null : "Đang tạm đóng",
          }))}
          emptyText="Chưa có chi nhánh"
        />
      )}
    </FormDialog>
  );
}
