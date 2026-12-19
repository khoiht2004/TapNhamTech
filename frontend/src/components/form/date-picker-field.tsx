"use client";

import { format, parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { useState } from "react";
import { vi } from "react-day-picker/locale/vi";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DateRange = {
  /** "yyyy-MM-dd". Bỏ trống maxDate = đến hôm nay */
  minDate: string;
  maxDate?: string;
  /** Tháng mở sẵn khi chưa chọn ngày */
  defaultMonth?: string;
};

type DatePickerFieldProps<T extends FieldValues> = DateRange & {
  control: Control<T>;
  name: FieldPath<T>;
  label: string;
  placeholder?: string;
};

/** Chọn ngày bằng Popover + Calendar của shadcn. Giá trị form là "yyyy-MM-dd", "" = chưa chọn */
export function DatePickerField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder = "Chọn ngày",
  ...range
}: DatePickerFieldProps<T>) {
  const [open, setOpen] = useState(false);
  const labelId = `${name}-label`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="gap-1.5">
          <FieldLabel id={labelId} htmlFor={name} className="typo-label-md text-on-surface">
            {label}
          </FieldLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                id={name}
                ref={field.ref}
                type="button"
                variant="outline"
                onBlur={field.onBlur}
                aria-labelledby={`${labelId} ${name}`}
                aria-invalid={fieldState.invalid}
                className={cn(
                  "h-11 w-full justify-between bg-surface-lowest px-3 font-normal",
                  !field.value && "text-on-surface-variant",
                )}
              >
                <span className="tabular-nums">
                  {field.value ? format(parseISO(field.value), "dd/MM/yyyy") : placeholder}
                </span>
                <CalendarIcon className="size-5 text-on-surface-variant" aria-hidden />
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-auto">
              <DatePickerCalendar
                {...range}
                value={field.value}
                onSelect={(value) => {
                  field.onChange(value);
                  setOpen(false);
                }}
              />
            </PopoverContent>
          </Popover>
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  );
}

type DatePickerCalendarProps = DateRange & { value: string; onSelect: (value: string) => void };

/** Tách riêng để "hôm nay" chỉ được tính khi mở lịch, không chạy lúc render phía server */
function DatePickerCalendar({ value, onSelect, minDate, maxDate, defaultMonth }: DatePickerCalendarProps) {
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
