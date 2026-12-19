import { useState, type FormEvent } from "react";

export function useCouponInput(applied: string, onApply: (code: string) => void) {
  const [value, setValue] = useState(applied);

  const apply = (code: string) => {
    const normalized = code.trim().toUpperCase();
    setValue(normalized);
    onApply(normalized);
  };

  return {
    value,
    setValue,
    apply,
    clear: () => apply(""),
    onSubmit: (event: FormEvent) => {
      event.preventDefault();
      apply(value);
    },
  };
}
