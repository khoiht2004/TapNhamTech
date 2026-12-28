import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type SelectFilterProps<T extends string> = {
  /** Tên ô cho trình đọc màn hình */
  label: string;
  value: T;
  options: {
    value: T;
    label: string;
    /** Chấm màu trước tên, vd: "bg-success" */ dotClassName?: string;
    /** Thụt vào trong danh sách (mục con), ô đã chọn vẫn hiện tên gọn */
    indent?: boolean;
  }[];
  onChange: (value: T) => void;
  className?: string;
};

/** Dropdown lọc danh sách (ngoài form) */
export function SelectFilter<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: SelectFilterProps<T>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as T)}>
      <SelectTrigger
        aria-label={label}
        className={cn("bg-surface-lowest w-full px-3 data-[size=default]:h-11", className)}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" className="max-h-80">
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className={cn("min-h-9 px-2", option.indent && "pl-6")}>
            {option.dotClassName && (
              <span className={cn("size-2.5 rounded-full", option.dotClassName)} aria-hidden />
            )}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
