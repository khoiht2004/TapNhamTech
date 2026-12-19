"use client";

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type SelectFieldProps<T extends FieldValues> = {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder: string;
  options: { code: string; name: string }[];
  disabled?: boolean;
  onValueChange?: (value: string) => void;
};

/** Dropdown shadcn nối với react-hook-form. Mở ra gõ chữ để nhảy tới mục cần chọn */
export function SelectField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  options,
  disabled,
  onValueChange,
}: SelectFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-1.5">
          <FieldLabel htmlFor={name} className="typo-label-md text-on-surface">
            {label}
          </FieldLabel>
          <Select
            value={field.value}
            disabled={disabled}
            onValueChange={(value) => {
              // Radix bắn "" khi danh sách mục thay đổi, không phải người dùng chọn
              if (!value) return;
              field.onChange(value);
              onValueChange?.(value);
            }}
          >
            <SelectTrigger
              id={name}
              ref={field.ref}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid}
              className="w-full bg-surface-lowest px-3 data-[size=default]:h-11"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent position="popper" className="max-h-72">
              {options.map((option) => (
                <SelectItem key={option.code} value={option.code} className="min-h-9 px-2">
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
