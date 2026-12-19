"use client";

import { REGEXP_ONLY_DIGITS } from "input-otp";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";

type OtpFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  length?: number;
};

/** Ô nhập mã OTP, mỗi chữ số 1 ô. Dán cả mã (kể cả có dấu cách) vẫn nhận */
export function OtpField<T extends FieldValues>({ control, name, label, length = 6 }: OtpFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-1.5">
          <FieldLabel htmlFor={name} className="typo-label-md text-on-surface">
            {label}
          </FieldLabel>
          <InputOTP
            {...field}
            id={name}
            maxLength={length}
            pattern={REGEXP_ONLY_DIGITS}
            pasteTransformer={(text) => text.replace(/\D/g, "")}
            aria-invalid={fieldState.invalid}
          >
            <InputOTPGroup className="w-full gap-2 has-aria-invalid:ring-0">
              {Array.from({ length }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={fieldState.invalid}
                  className="h-12 w-auto min-w-0 flex-1 rounded-lg border bg-surface-lowest typo-title-md tabular-nums"
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
