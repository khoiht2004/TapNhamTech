import type { ComponentProps } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";

type TextareaFieldProps = ComponentProps<typeof Textarea> & { label: string; error?: string };

export function TextareaField({ label, error, id, ...props }: TextareaFieldProps) {
  const inputId = id ?? props.name;
  return (
    <Field data-invalid={Boolean(error)} className="gap-1.5">
      <FieldLabel htmlFor={inputId} className="typo-label-md text-on-surface">
        {label}
      </FieldLabel>
      <Textarea id={inputId} aria-invalid={Boolean(error)} className="bg-surface-lowest" {...props} />
      <FieldError errors={[{ message: error }]} />
    </Field>
  );
}
