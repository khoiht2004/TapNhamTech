"use client";

import { KeyRoundIcon, MailIcon } from "lucide-react";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { useVerifyEmailForm } from "../_hooks/use-verify-email-form";

export function VerifyEmailForm() {
  const { form, onSubmit, onResend, isLoading, isResending } = useVerifyEmailForm();
  const { errors } = form.formState;

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <FormField
        label="Email"
        type="email"
        icon={MailIcon}
        error={errors.email?.message}
        {...form.register("email")}
      />
      <FormField
        label="Mã xác thực"
        icon={KeyRoundIcon}
        inputMode="numeric"
        maxLength={6}
        autoComplete="one-time-code"
        placeholder="Gồm 6 chữ số"
        className="tracking-[0.3em] tabular-nums"
        error={errors.code?.message}
        {...form.register("code")}
      />
      <SubmitButton isLoading={isLoading}>Xác thực</SubmitButton>
      <Button type="button" variant="link" onClick={onResend} disabled={isResending}>
        {isResending ? "Đang gửi..." : "Gửi lại mã"}
      </Button>
    </form>
  );
}
