"use client";

import type { ReactNode } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type CheckboxFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: ReactNode;
  disabled?: boolean;
};

/** Checkbox shadcn nối với react-hook-form qua Controller */
export function CheckboxField<T extends FieldValues>({
  control,
  name,
  label,
  disabled,
}: CheckboxFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <div className="flex flex-col gap-1">
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="items-start gap-2"
          >
            <Checkbox
              id={name}
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              onBlur={field.onBlur}
              disabled={disabled}
              aria-invalid={fieldState.invalid}
            />
            {/* Lề trong + lề ngoài âm: vùng bấm cao 44px mà không đẩy bố cục */}
            <FieldLabel
              htmlFor={name}
              className="text-on-surface-variant -my-3.5 py-3.5 text-xs font-normal"
            >
              {label}
            </FieldLabel>
          </Field>
          <FieldError errors={[fieldState.error]} />
        </div>
      )}
    />
  );
}
