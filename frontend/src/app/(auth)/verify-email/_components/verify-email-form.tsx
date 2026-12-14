"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/form/submit-button";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { useResendVerificationMutation, useVerifyEmailMutation } from "@/services/auth.service";
import { verifyEmailSchema, type VerifyEmailForm as VerifyValues } from "@/validations/auth.schema";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resend, { isLoading: isResending }] = useResendVerificationMutation();

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm<VerifyValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { email: searchParams.get("email") ?? "", code: "" },
  });

  const onSubmit = async (values: VerifyValues) => {
    try {
      toast.success(await verifyEmail(values).unwrap());
      router.replace(routes.login);
    } catch (error) {
      toast.error(getErrorMessage(error, "Xác thực thất bại"));
    }
  };

  const onResend = async () => {
    if (!(await trigger("email"))) return;
    try {
      toast.success(await resend({ email: getValues("email") }).unwrap());
    } catch (error) {
      toast.error(getErrorMessage(error, "Gửi lại mã thất bại"));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
      <FormField label="Email" type="email" error={errors.email?.message} {...register("email")} />
      <FormField
        label="Mã xác thực"
        inputMode="numeric"
        maxLength={6}
        autoComplete="one-time-code"
        error={errors.code?.message}
        {...register("code")}
      />
      <SubmitButton isLoading={isLoading}>Xác thực</SubmitButton>
      <Button type="button" variant="link" onClick={onResend} disabled={isResending}>
        {isResending ? "Đang gửi..." : "Gửi lại mã"}
      </Button>
    </form>
  );
}
