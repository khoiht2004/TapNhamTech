"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/form/form-field";
import { PasswordField } from "@/components/form/password-field";
import { SelectField } from "@/components/form/select-field";
import { ROLE_LABEL } from "@/config/admin-status";
import type { AdminUser } from "@/types";
import { useUserForm } from "../_hooks/use-user-form";

const ROLE_OPTIONS = Object.entries(ROLE_LABEL).map(([code, name]) => ({ code, name }));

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

  return (
    <FormDialog
      title={user ? "Sửa tài khoản" : "Thêm tài khoản"}
      description={user ? user.email : "Tài khoản dùng được ngay, không cần xác thực email."}
      submitLabel={user ? "Lưu thay đổi" : "Thêm tài khoản"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField label="Họ và tên *" autoComplete="off" error={errors.name?.message} {...register("name")} />
      {!user && (
        <FormField
          label="Email *"
          type="email"
          autoComplete="off"
          error={errors.email?.message}
          {...register("email")}
        />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Số điện thoại *"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <SelectField
          control={control}
          name="role"
          label="Vai trò *"
          placeholder="Chọn vai trò"
          options={ROLE_OPTIONS}
          disabled={isMe}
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
    </FormDialog>
  );
}
