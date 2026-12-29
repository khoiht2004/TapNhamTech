"use client";

import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { DatePicker, type DateRangeLimit } from "@/components/common/date-picker";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

type DatePickerFieldProps<T extends FieldValues> = DateRangeLimit & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
};

/** DatePicker nối với react-hook-form: label + lỗi. Giá trị form là "yyyy-MM-dd", "" = chưa chọn */
export function DatePickerField<T extends FieldValues>({
  control,
  name,
  label,
  ...pickerProps
}: DatePickerFieldProps<T>) {
  const labelId = `${name}-label`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-1.5">
          <FieldLabel id={labelId} htmlFor={name} className="typo-label-md text-on-surface">
            {label}
          </FieldLabel>
          <DatePicker
            {...pickerProps}
            id={name}
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            invalid={fieldState.invalid}
            labelledBy={labelId}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}
