"use client";

import { CheckboxField } from "@/components/form/checkbox-field";
import { FormField } from "@/components/form/form-field";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { Button } from "@/components/ui/button";
import { useAddressForm } from "@/hooks/use-address-form";
import type { Address } from "@/types";

type AddressFormProps = {
  /** null = thêm mới */
  address: Address | null;
  onSaved: (address: Address) => void;
  /** Không truyền = bắt buộc phải nhập (chưa có địa chỉ nào) */
  onCancel?: () => void;
  submitLabel?: string;
};

/** Dùng chung cho sổ địa chỉ và trang thanh toán */
export function AddressForm({ address, onSaved, onCancel, submitLabel = "Lưu vào sổ địa chỉ" }: AddressFormProps) {
  const { form, onSubmit, ...state } = useAddressForm(address, onSaved);
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="flex flex-col gap-4 rounded-lg border border-outline-variant bg-surface-low p-4 sm:p-6"
    >
      <h3 className="typo-title-md text-on-surface">{address ? "Sửa địa chỉ" : "Thêm địa chỉ nhận hàng mới"}</h3>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Người nhận *"
          autoComplete="name"
          error={errors.recipientName?.message}
          {...register("recipientName")}
        />
        <FormField
          label="Số điện thoại *"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <SelectField
          control={control}
          name="provinceCode"
          label="Tỉnh / Thành phố *"
          placeholder="Chọn tỉnh / thành phố"
          options={state.provinces}
          onValueChange={state.resetWard}
        />
        <SelectField
          control={control}
          name="wardCode"
          label="Phường / Xã *"
          placeholder={
            !state.hasProvince ? "Chọn tỉnh / thành trước" : state.isLoadingWards ? "Đang tải..." : "Chọn phường / xã"
          }
          options={state.wards}
          disabled={!state.hasProvince || state.isLoadingWards}
        />
        <FormField
          label="Số nhà, tên đường *"
          placeholder="VD: 125/4 Nguyễn Văn Cừ"
          autoComplete="street-address"
          error={errors.street?.message}
          {...register("street")}
        />
        <FormField
          label="Tên gợi nhớ *"
          placeholder="VD: Nhà riêng, Công ty"
          error={errors.label?.message}
          {...register("label")}
        />
      </div>

      {state.locationError && (
        <p role="alert" className="flex items-center gap-2 text-sm text-destructive">
          Không tải được danh sách tỉnh, phường.
          <Button type="button" variant="link" className="h-auto p-0" onClick={state.retryLocations}>
            Thử lại
          </Button>
        </p>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {address?.isDefault ? (
          <p className="text-xs text-on-surface-variant">Đây là địa chỉ mặc định</p>
        ) : (
          <CheckboxField control={control} name="isDefault" label="Đặt làm địa chỉ mặc định" />
        )}
        <div className="flex shrink-0 gap-2">
          {onCancel && (
            <Button type="button" variant="outline" className="h-11 flex-1 px-5 sm:flex-none" onClick={onCancel}>
              Hủy
            </Button>
          )}
          <SubmitButton isLoading={state.isSaving} className="w-auto flex-1 px-5 sm:flex-none">
            {submitLabel}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
