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

const DEMO_ACCOUNTS = [
  {
    label: "Quản trị viên",
    email: "admin@tapnhamtech.vn",
    password: "TapNham@123",
  },
  {
    label: "Nhân viên 1",
    email: "nhanvien1@tapnhamtech.vn",
    password: "TapNham@123",
  },
  {
    label: "Nhân viên 2",
    email: "nhanvien2@tapnhamtech.vn",
    password: "TapNham@123",
  },
  {
    label: "Khách 1",
    email: "khachhang1@gmail.com",
    password: "TapNham@123",
  },
  {
    label: "Khách 2",
    email: "khachhang2@gmail.com",
    password: "TapNham@123",
  },
  {
    label: "Khách 3",
    email: "khachhang3@gmail.com",
    password: "TapNham@123",
  },
];

export function LoginForm() {
  const { form, onSubmit, isLoading, notifyComingSoon } = useLoginForm();
  const { register, control, formState, setValue } = form;
  const { errors } = formState;

  const handleQuickFill = (email: string, password: string) => {
    setValue("email", email, { shouldValidate: true, shouldDirty: true });
    setValue("password", password, { shouldValidate: true, shouldDirty: true });
  };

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
            className="typo-label-md h-auto shrink-0 p-0"
            onClick={() => notifyComingSoon("Quên mật khẩu")}
          >
            Quên mật khẩu?
          </Button>
        </div>

        <SubmitButton isLoading={isLoading}>Đăng nhập</SubmitButton>
      </form>

      <AuthDivider label="Hoặc đăng nhập nhanh" />

      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          className="h-10"
          onClick={() => notifyComingSoon("Đăng nhập Google")}
        >
          <UserRoundIcon className="text-primary" aria-hidden />
          Google
        </Button>
        <Button
          variant="outline"
          className="h-10"
          onClick={() => notifyComingSoon("Đăng nhập bằng QR")}
        >
          <QrCodeIcon className="text-primary" aria-hidden />
          Mã QR
        </Button>
      </div>

      <p className="text-on-surface-variant text-center text-sm">
        Chưa có tài khoản?{" "}
        <Link href={routes.register} className="typo-label-lg text-primary hover:underline">
          Đăng ký ngay
        </Link>
      </p>

      {/* Quick fill account - for testing */}
      <div className="border-border flex flex-col justify-center space-y-2 border-t pt-4">
        <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
          Tài khoản dùng thử
        </p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => handleQuickFill(acc.email, acc.password)}
              className="border-border bg-muted/50 hover:border-primary hover:bg-primary/5 flex cursor-pointer flex-col items-start rounded-xl border p-2.5 text-left text-xs font-medium transition-all"
            >
              <span className="text-foreground w-full truncate font-semibold">{acc.label}</span>
              <span className="text-muted-foreground text-[10px]">{acc.email}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
