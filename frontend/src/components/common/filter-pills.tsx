import { cn } from "@/lib/utils";

type FilterPillsProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string; count?: number }[];
  onChange: (value: T) => void;
  className?: string;
};

/** Nhóm nút lọc, mỗi lúc chọn 1 nút */
export function FilterPills<T extends string>({ label, value, options, onChange, className }: FilterPillsProps<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "min-h-11 cursor-pointer rounded-full border px-4 typo-label-md tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
            value === option.value
              ? "border-primary bg-primary text-on-primary"
              : "border-outline-variant bg-surface-low text-on-surface hover:bg-surface-container",
          )}
        >
          {option.label}
          {option.count !== undefined && ` (${option.count})`}
        </button>
      ))}
    </div>
  );
}
