"use client";

import Link from "next/link";
import { MailIcon, QrCodeIcon, UserRoundIcon } from "lucide-react";
import { AuthDivider } from "@/components/form/auth-divider";
import { CheckboxField } from "@/components/form/checkbox-field";
import { FormField } from "@/components/form/form-field";
import { PasswordField } from "@/components/form/password-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useLoginForm } from "../_hooks/use-login-form";

export function LoginForm() {
  const { form, onSubmit, isLoading, notifyComingSoon } = useLoginForm();
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
        <FormField
          label="Email"
          type="email"
          icon={MailIcon}
          autoComplete="email"
          placeholder="ban@email.com"
          error={errors.email?.message}
          {...register("email")}
        />
        <PasswordField
          label="Mật khẩu"
          autoComplete="current-password"
          placeholder="Nhập mật khẩu của bạn"
          error={errors.password?.message}
          {...register("password")}
        />

        <div className="flex items-center justify-between gap-2">
          <CheckboxField control={control} name="remember" label="Ghi nhớ đăng nhập" />
          <Button
            type="button"
            variant="link"
            className="h-auto shrink-0 p-0 typo-label-md"
            onClick={() => notifyComingSoon("Quên mật khẩu")}
          >
            Quên mật khẩu?
          </Button>
        </div>

        <SubmitButton isLoading={isLoading}>Đăng nhập</SubmitButton>
      </form>

      <AuthDivider label="Hoặc đăng nhập nhanh" />

      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" className="h-10" onClick={() => notifyComingSoon("Đăng nhập Google")}>
          <UserRoundIcon className="text-primary" aria-hidden />
          Google
        </Button>
        <Button variant="outline" className="h-10" onClick={() => notifyComingSoon("Đăng nhập bằng QR")}>
          <QrCodeIcon className="text-primary" aria-hidden />
          Mã QR
        </Button>
      </div>

      <p className="text-center text-sm text-on-surface-variant">
        Chưa có tài khoản?{" "}
        <Link href={routes.register} className="typo-label-lg text-primary hover:underline">
          Đăng ký ngay
        </Link>
      </p>
    </>
  );
}
