"use client";

import { EyeIcon, EyeOffIcon, LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToggle } from "@/hooks/use-toggle";
import { FormField, type FormFieldProps } from "./form-field";

type PasswordFieldProps = Omit<FormFieldProps, "type" | "trailing">;

export function PasswordField({ icon = LockIcon, ...props }: PasswordFieldProps) {
  const [visible, toggleVisible] = useToggle();

  return (
    <FormField
      {...props}
      icon={icon}
      type={visible ? "text" : "password"}
      trailing={
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={toggleVisible}
          aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
          className="text-on-surface-variant hover:text-primary relative after:absolute after:-inset-2"
        >
          {visible ? <EyeOffIcon tabIndex={-1} /> : <EyeIcon tabIndex={-1} />}
        </Button>
      }
    />
  );
}
