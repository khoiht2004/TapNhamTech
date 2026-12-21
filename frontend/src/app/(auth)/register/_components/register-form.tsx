"use client";

import Link from "next/link";
import { MailIcon, PhoneIcon, UserIcon } from "lucide-react";
import { CheckboxField } from "@/components/form/checkbox-field";
import { FormField } from "@/components/form/form-field";
import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { routes } from "@/config/routes";
import { useStoreInfo } from "@/hooks/use-store-info";
import { useRegisterForm } from "../_hooks/use-register-form";

export function RegisterForm() {
  const { name: storeName } = useStoreInfo();
  const { form, onSubmit, isLoading } = useRegisterForm();
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          label="Họ và tên"
          icon={UserIcon}
          autoComplete="name"
          placeholder="Ví dụ: Nguyễn Minh Tuấn"
          error={errors.name?.message}
          {...register("name")}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Số điện thoại"
            type="tel"
            inputMode="numeric"
            icon={PhoneIcon}
            autoComplete="tel"
            placeholder="0908 456 789"
            className="tabular-nums"
            error={errors.phone?.message}
            {...register("phone")}
          />
          <FormField
            label="Email"
            type="email"
            icon={MailIcon}
            autoComplete="email"
            placeholder="ban@email.com"
            error={errors.email?.message}
            {...register("email")}
          />
        </div>
        <PasswordField
          label="Mật khẩu"
          autoComplete="new-password"
          placeholder="Tối thiểu 8 ký tự, gồm chữ và số"
          error={errors.password?.message}
          {...register("password")}
        />
        <PasswordField
          label="Xác nhận mật khẩu"
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          error={errors.confirmPassword?.message}
          {...register("confirmPassword")}
        />
        <CheckboxField
          control={control}
          name="agreeTerms"
          label={`Tôi đồng ý với Điều khoản dịch vụ & Chính sách bảo mật của ${storeName}`}
        />
        <SubmitButton isLoading={isLoading}>Đăng ký</SubmitButton>
      </form>

      <p className="text-center text-sm text-on-surface-variant">
        Đã có tài khoản?{" "}
        <Link href={routes.login} className="typo-label-lg text-primary hover:underline">
          Đăng nhập ngay
        </Link>
      </p>
    </>
  );
}
