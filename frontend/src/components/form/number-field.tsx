"use client";

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const formatter = new Intl.NumberFormat("vi-VN");
/** Đủ cho số tiền 10 tỷ, tránh số quá lớn bị làm tròn */
const MAX_DIGITS = 12;

type NumberFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  /** Đơn vị hiện ở cuối ô: ₫, %, lượt... */
  suffix?: string;
  placeholder?: string;
  hint?: string;
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
};

/** Ô nhập số nguyên, tự chấm hàng nghìn khi gõ. Giá trị form là number, null = bỏ trống */
export function NumberField<T extends FieldValues>({
  control,
  name,
  label,
  suffix,
  placeholder,
  hint,
  hideLabel,
  disabled,
  className,
}: NumberFieldProps<T>) {
  const hintId = `${name}-hint`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-1.5">
          <FieldLabel
            htmlFor={name}
            className={cn("typo-label-md text-on-surface", hideLabel && "sr-only")}
          >
            {label}
          </FieldLabel>
          <div className="relative flex items-center">
            <Input
              id={name}
              ref={field.ref}
              inputMode="numeric"
              autoComplete="off"
              disabled={disabled}
              placeholder={placeholder}
              value={typeof field.value === "number" ? formatter.format(field.value) : ""}
              onBlur={field.onBlur}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, MAX_DIGITS);
                field.onChange(digits === "" ? null : Number(digits));
              }}
              aria-invalid={fieldState.invalid}
              aria-describedby={hint ? hintId : undefined}
              className={cn("bg-surface-lowest h-11 tabular-nums", suffix && "pr-12", className)}
            />
            {suffix && (
              <span className="text-on-surface-variant pointer-events-none absolute right-3 text-sm">
                {suffix}
              </span>
            )}
          </div>
          {hint && (
            <p id={hintId} className="text-on-surface-variant text-xs">
              {hint}
            </p>
          )}
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
