"use client";

import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { useChangePasswordForm } from "../_hooks/use-change-password-form";

export function ChangePasswordForm() {
  const { form, onSubmit, isLoading } = useChangePasswordForm();
  const { register, formState } = form;
  const { errors } = formState;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <PasswordField
          label="Mật khẩu hiện tại *"
          autoComplete="current-password"
          error={errors.oldPassword?.message}
          {...register("oldPassword")}
        />
      </div>
      <PasswordField
        label="Mật khẩu mới *"
        placeholder="Tối thiểu 8 ký tự"
        autoComplete="new-password"
        error={errors.newPassword?.message}
        {...register("newPassword")}
      />
      <PasswordField
        label="Xác nhận mật khẩu mới *"
        placeholder="Nhập lại mật khẩu mới"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <div className="flex sm:col-span-2 sm:justify-end">
        <SubmitButton
          variant="outline"
          isLoading={isLoading}
          className="border-primary text-primary hover:bg-primary/5 hover:text-primary sm:w-auto sm:px-6"
        >
          Đổi mật khẩu
        </SubmitButton>
      </div>
    </form>
  );
}
