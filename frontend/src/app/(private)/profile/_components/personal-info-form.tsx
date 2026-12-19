"use client";

import { DatePickerField } from "@/components/form/date-picker-field";
import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import type { User } from "@/types";
import { usePersonalInfoForm } from "../_hooks/use-personal-info-form";

const GENDERS = [
  { value: "MALE", label: "Nam" },
  { value: "FEMALE", label: "Nữ" },
  { value: "OTHER", label: "Khác" },
] as const;

export function PersonalInfoForm({ user }: { user: User }) {
  const { form, onSubmit, isLoading } = usePersonalInfoForm(user);
  const { control, register, formState } = form;
  const { errors, isDirty } = formState;

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField label="Họ và tên *" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <FormField
          label="Số điện thoại *"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <FormField label="Email đăng nhập (không đổi được)" name="email" type="email" value={user.email} disabled readOnly />
        <DatePickerField
          control={control}
          name="birthday"
          label="Ngày sinh"
          placeholder="Chọn ngày sinh"
          minDate="1900-01-01"
          defaultMonth="2000-01-01"
        />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <fieldset className="flex flex-wrap items-center gap-x-5">
          <legend className="float-left mr-5 typo-label-md text-on-surface">Giới tính</legend>
          {GENDERS.map(({ value, label }) => (
            <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 text-sm">
              <input type="radio" value={value} className="size-4 accent-primary" {...register("gender")} />
              {label}
            </label>
          ))}
        </fieldset>
        <SubmitButton isLoading={isLoading} disabled={!isDirty} className="sm:w-auto sm:px-6">
          Lưu thông tin
        </SubmitButton>
      </div>
    </form>
  );
}
