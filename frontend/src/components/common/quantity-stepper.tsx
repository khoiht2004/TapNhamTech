import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  /** Tên sản phẩm, để trình đọc màn hình phân biệt các dòng */
  label?: string;
  size?: "sm" | "md";
  disabled?: boolean;
};

export function QuantityStepper({ value, max, onChange, label, size = "md", disabled }: QuantityStepperProps) {
  const button = size === "sm" ? "size-9" : "size-11";
  const suffix = label ? ` ${label}` : "";

  return (
    <div className="inline-flex shrink-0 items-center rounded-lg border border-outline-variant bg-surface-lowest">
      <Button
        type="button"
        variant="ghost"
        className={cn(button, "rounded-r-none")}
        aria-label={`Giảm số lượng${suffix}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      >
        <MinusIcon aria-hidden />
      </Button>
      <span className={cn("text-center typo-title-sm tabular-nums", size === "sm" ? "w-7" : "w-10")} aria-live="polite">
        {value}
      </span>
      <Button
        type="button"
        variant="ghost"
        className={cn(button, "rounded-l-none")}
        aria-label={`Tăng số lượng${suffix}`}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      >
        <PlusIcon aria-hidden />
      </Button>
    </div>
  );
}
