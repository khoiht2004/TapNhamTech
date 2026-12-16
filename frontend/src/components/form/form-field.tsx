import type { LucideIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type FormFieldProps = ComponentProps<typeof Input> & {
  label: string;
  error?: string;
  icon?: LucideIcon;
  /** Nút/phần tử bên phải ô input (vd nút ẩn/hiện mật khẩu) */
  trailing?: ReactNode;
};

/** Label + Input (có icon) + lỗi validate, ghép từ component shadcn */
export function FormField({ label, error, icon: Icon, trailing, id, className, ...props }: FormFieldProps) {
  const inputId = id ?? props.name;
  return (
    <Field data-invalid={Boolean(error)} className="gap-1.5">
      <FieldLabel htmlFor={inputId} className="typo-label-md text-on-surface">
        {label}
      </FieldLabel>
      <div className="relative flex items-center">
        {Icon && (
          <Icon className="pointer-events-none absolute left-3 size-5 text-on-surface-variant" aria-hidden />
        )}
        <Input
          id={inputId}
          aria-invalid={Boolean(error)}
          className={cn("h-11 bg-surface-lowest", Icon && "pl-10", trailing && "pr-11", className)}
          {...props}
        />
        {trailing && <div className="absolute right-1.5">{trailing}</div>}
      </div>
      <FieldError errors={[{ message: error }]} />
    </Field>
  );
}
