"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { useLoginMutation } from "@/services/auth.service";
import { tokenStorage } from "@/utils/token-storage";
import { loginSchema, type LoginForm as LoginValues } from "@/validations/auth.schema";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [login, { isLoading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values: LoginValues) => {
    try {
      const data = await login(values).unwrap();
      tokenStorage.save(data);
      toast.success("Đăng nhập thành công");
      // login invalidates tag "User" → AuthInitializer tự gọi lại /auth/me
      router.replace(searchParams.get("redirect") ?? routes.dashboard);
    } catch (error) {
      const message = getErrorMessage(error, "Đăng nhập thất bại");
      toast.error(message);
      // Tài khoản chưa xác thực → chuyển sang trang nhập OTP
      if ((error as { status?: number }).status === 403) {
        router.push(`${routes.verifyEmail}?email=${encodeURIComponent(values.email)}`);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <FormField
        label="Mật khẩu"
        type="password"
        autoComplete="current-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <SubmitButton isLoading={isLoading}>Đăng nhập</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{" "}
        <Link href={routes.register} className="font-medium text-foreground underline underline-offset-4">
          Đăng ký
        </Link>
      </p>
    </form>
  );
}
