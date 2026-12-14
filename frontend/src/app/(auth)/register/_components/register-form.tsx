"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { useRegisterMutation } from "@/services/auth.service";
import { registerSchema, type RegisterForm as RegisterValues } from "@/validations/auth.schema";

export function RegisterForm() {
  const router = useRouter();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (values: RegisterValues) => {
    const body = { name: values.name, email: values.email, password: values.password };
    try {
      const data = await registerUser(body).unwrap();
      toast.success(data.message);
      router.push(`${routes.verifyEmail}?email=${encodeURIComponent(data.email)}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Đăng ký thất bại"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <FormField label="Họ tên" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <FormField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      <FormField
        label="Mật khẩu"
        type="password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />
      <FormField
        label="Xác nhận mật khẩu"
        type="password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />
      <SubmitButton isLoading={isLoading}>Đăng ký</SubmitButton>
      <p className="text-center text-sm text-muted-foreground">
        Đã có tài khoản?{" "}
        <Link href={routes.login} className="font-medium text-foreground underline underline-offset-4">
          Đăng nhập
        </Link>
      </p>
    </form>
  );
}
