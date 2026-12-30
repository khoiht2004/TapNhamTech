"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export type CheckboxOption = { value: string; label: string; description?: string | null };

type CheckboxListFieldProps<T extends FieldValues> = {
  control: Control<T>;
  /** Trường kiểu string[] */
  name: FieldPath<T>;
  legend: string;
  options: CheckboxOption[];
  disabled?: boolean;
  emptyText?: string;
  /** Nhiều nhóm cùng 1 trường: chỉ 1 nhóm hiện lỗi */
  hideError?: boolean;
  className?: string;
};

/** Chọn nhiều bằng checkbox, giá trị là mảng value. Mỗi dòng cao ≥ 44px cho dễ bấm */
export function CheckboxListField<T extends FieldValues>({
  control,
  name,
  legend,
  options,
  disabled,
  emptyText = "Chưa có lựa chọn",
  hideError,
  className,
}: CheckboxListFieldProps<T>) {
  const baseId = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const value: string[] = field.value ?? [];
        const toggle = (v: string, on: boolean) =>
          field.onChange(on ? [...value, v] : value.filter((x) => x !== v));
        return (
          <fieldset
            className="flex flex-col gap-2"
            aria-invalid={fieldState.invalid}
            disabled={disabled}
          >
            <legend className="typo-label-lg text-on-surface mb-1">{legend}</legend>
            {options.length === 0 ? (
              <p className="text-on-surface-variant text-sm">{emptyText}</p>
            ) : (
              <div className={cn("grid gap-x-4 sm:grid-cols-2", className)}>
                {options.map((o, i) => {
                  const id = `${baseId}-${i}`;
                  return (
                    <label
                      key={o.value}
                      htmlFor={id}
                      className="flex min-h-11 cursor-pointer items-start gap-2 py-2 has-disabled:cursor-not-allowed has-disabled:opacity-60"
                    >
                      <Checkbox
                        id={id}
                        className="mt-0.5"
                        checked={value.includes(o.value)}
                        onCheckedChange={(c) => toggle(o.value, c === true)}
                        onBlur={field.onBlur}
                        disabled={disabled}
                      />
                      <span className="flex flex-col gap-0.5">
                        <span className="text-on-surface text-sm">{o.label}</span>
                        {o.description && (
                          <span className="text-on-surface-variant text-xs">{o.description}</span>
                        )}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
            {!hideError && <FieldError errors={[fieldState.error]} />}
          </fieldset>
        );
      }}
    />
  );
}
