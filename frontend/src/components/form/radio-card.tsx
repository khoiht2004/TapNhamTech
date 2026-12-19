import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type RadioCardProps = {
  name: string;
  checked: boolean;
  onSelect: () => void;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
};

/** Thẻ chọn 1 trong nhiều, dùng radio thật để bàn phím và trình đọc màn hình hoạt động sẵn */
export function RadioCard({ name, checked, onSelect, disabled, className, children }: RadioCardProps) {
  return (
    <label
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 transition-colors has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
        checked ? "border-primary bg-surface-low ring-1 ring-primary" : "border-outline-variant bg-surface-lowest",
        disabled ? "cursor-not-allowed bg-surface-low" : "cursor-pointer hover:border-primary",
        className,
      )}
    >
      <input
        type="radio"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="mt-0.5 size-4 shrink-0 accent-primary outline-none"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">{children}</span>
    </label>
  );
}
