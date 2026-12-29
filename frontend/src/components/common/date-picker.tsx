"use client";

import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState, type Ref } from "react";
import { vi } from "react-day-picker/locale/vi";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const DEFAULT_MIN_DATE = "2020-01-01";

export type DateRangeLimit = {
  /** "yyyy-MM-dd". Bỏ trống minDate = 01/01/2020, maxDate = hôm nay */
  minDate?: string;
  maxDate?: string;
  /** Tháng mở sẵn khi chưa chọn ngày */
  defaultMonth?: string;
};

type DatePickerCalendarProps = DateRangeLimit & {
  value: string;
  onSelect: (value: string) => void;
};

/** Lịch shadcn tiếng Việt. Tách riêng để "hôm nay" chỉ được tính khi mở lịch, không chạy lúc render phía server */
function DatePickerCalendar({
  value,
  onSelect,
  minDate = DEFAULT_MIN_DATE,
  maxDate,
  defaultMonth,
}: DatePickerCalendarProps) {
  const selected = value ? parseISO(value) : undefined;
  const min = parseISO(minDate);
  const max = maxDate ? parseISO(maxDate) : new Date();

  return (
    <>
      <Calendar
        mode="single"
        autoFocus
        locale={vi}
        captionLayout="dropdown"
        reverseYears
        formatters={{ formatMonthDropdown: (date) => `Tháng ${date.getMonth() + 1}` }}
        selected={selected}
        defaultMonth={selected ?? (defaultMonth ? parseISO(defaultMonth) : max)}
        startMonth={min}
        endMonth={max}
        disabled={{ before: min, after: max }}
        onSelect={(date) => date && onSelect(format(date, "yyyy-MM-dd"))}
        className="p-0 [--cell-size:--spacing(9)]"
      />
      {value && (
        <Button type="button" variant="ghost" className="h-9" onClick={() => onSelect("")}>
          Xóa ngày đã chọn
        </Button>
      )}
    </>
  );
}

type DatePickerProps = DateRangeLimit & {
  /** "yyyy-MM-dd", "" = chưa chọn */
  value: string;
  onChange: (value: string) => void;
  /** Tên đọc cho trình đọc màn hình khi không có label hiển thị (bộ lọc) */
  label?: string;
  placeholder?: string;
  className?: string;
  // Các prop dưới dùng khi nối với form (DatePickerField)
  id?: string;
  ref?: Ref<HTMLButtonElement>;
  onBlur?: () => void;
  invalid?: boolean;
  /** id của label hiển thị bên ngoài */
  labelledBy?: string;
};

/**
 * Ô chọn ngày: nút hiển thị ngày + lịch trong Popover.
 * Dùng thẳng cho bộ lọc; trong react-hook-form dùng DatePickerField (bọc component này).
 */
export function DatePicker({
  value,
  onChange,
  label,
  placeholder = "Chọn ngày",
  className,
  id,
  ref,
  onBlur,
  invalid,
  labelledBy,
  ...range
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const display = value ? format(parseISO(value), "dd/MM/yyyy") : "";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          ref={ref}
          type="button"
          variant="outline"
          onBlur={onBlur}
          aria-invalid={invalid}
          aria-labelledby={labelledBy && id ? `${labelledBy} ${id}` : undefined}
          aria-label={labelledBy ? undefined : display ? `${label}: ${display}` : label}
          className={cn(
            "bg-surface-lowest h-11 w-full justify-between px-3 font-normal",
            !value && "text-on-surface-variant",
            className,
          )}
        >
          <span className="truncate tabular-nums">{display || placeholder}</span>
          <CalendarIcon className="text-on-surface-variant size-5" aria-hidden />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto">
        <DatePickerCalendar
          {...range}
          value={value}
          onSelect={(next) => {
            onChange(next);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
