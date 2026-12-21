"use client";

import { FormField } from "@/components/form/form-field";
import { SubmitButton } from "@/components/form/submit-button";
import { useSaveCoupon } from "../_hooks/use-save-coupon";

export function SaveCouponForm({ onSaved }: { onSaved: () => void }) {
  const { form, onSubmit, isSaving } = useSaveCoupon(onSaved);

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-2 sm:flex-row sm:items-start">
      <div className="flex-1">
        <FormField
          label="Nhập mã để lưu vào kho"
          placeholder="VD: TECH500K"
          autoComplete="off"
          maxLength={50}
          className="font-mono uppercase placeholder:font-sans placeholder:normal-case"
          error={form.formState.errors.code?.message}
          {...form.register("code")}
        />
      </div>
      {/* Đẩy nút xuống ngang hàng ô nhập (nhãn nằm phía trên ô) */}
      <SubmitButton isLoading={isSaving} className="px-6 sm:mt-6 sm:w-auto">
        Lưu mã
      </SubmitButton>
    </form>
  );
}
