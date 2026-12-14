import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type FormFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: string;
};

/** Label + Input + lỗi validate, ghép từ các component shadcn */
export function FormField({ label, error, id, ...props }: FormFieldProps) {
  const inputId = id ?? props.name;
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <Input id={inputId} aria-invalid={Boolean(error)} {...props} />
      <FieldError errors={[{ message: error }]} />
    </Field>
  );
}
