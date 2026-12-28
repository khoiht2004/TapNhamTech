"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { DatePickerField } from "@/components/form/date-picker-field";
import { FormField } from "@/components/form/form-field";
import { NumberField } from "@/components/form/number-field";
import { SelectField } from "@/components/form/select-field";
import { COUPON_AUDIENCE_LABEL, PROMOTION_DATE_RANGE } from "@/config/admin-status";
import type { AdminCoupon } from "@/types";
import { useCouponForm } from "../_hooks/use-coupon-form";

const TYPE_OPTIONS = [
  { code: "PERCENT", name: "Giảm theo phần trăm (%)" },
  { code: "FIXED", name: "Giảm số tiền cố định (₫)" },
];
const AUDIENCE_OPTIONS = Object.entries(COUPON_AUDIENCE_LABEL).map(([code, name]) => ({
  code,
  name,
}));

type CouponFormDialogProps = {
  /** null = tạo mới */
  coupon: AdminCoupon | null;
  onClose: () => void;
};

export function CouponFormDialog({ coupon, onClose }: CouponFormDialogProps) {
  const { form, onSubmit, isSaving, isPercent, isCodeLocked } = useCouponForm(coupon, onClose);
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <FormDialog
      title={coupon ? `Sửa mã ${coupon.code}` : "Tạo mã giảm giá mới"}
      submitLabel={coupon ? "Lưu thay đổi" : "Tạo mã"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
      className="sm:max-w-2xl"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label={isCodeLocked ? "Mã coupon (đã có người dùng, không đổi được)" : "Mã coupon *"}
          placeholder="VD: TNTGIAM10"
          autoComplete="off"
          readOnly={isCodeLocked}
          className="read-only:bg-surface-container font-mono uppercase placeholder:normal-case"
          error={errors.code?.message}
          {...register("code")}
        />
        <SelectField
          control={control}
          name="audience"
          label="Nhóm áp dụng"
          placeholder="Chọn nhóm"
          options={AUDIENCE_OPTIONS}
        />
        <div className="sm:col-span-2">
          <FormField
            label="Mô tả"
            placeholder="VD: Giảm 10% cho đơn từ 1 triệu"
            autoComplete="off"
            error={errors.description?.message}
            {...register("description")}
          />
        </div>
        <SelectField
          control={control}
          name="type"
          label="Loại giảm giá"
          placeholder="Chọn loại"
          options={TYPE_OPTIONS}
        />
        <NumberField
          control={control}
          name="value"
          label="Mức giảm *"
          suffix={isPercent ? "%" : "₫"}
        />
        <NumberField control={control} name="minOrderValue" label="Đơn tối thiểu *" suffix="₫" />
        {isPercent && (
          <NumberField
            control={control}
            name="maxDiscount"
            label="Giảm tối đa"
            suffix="₫"
            placeholder="Không giới hạn"
          />
        )}
        <NumberField
          control={control}
          name="usageLimit"
          label="Tổng số lượt"
          suffix="lượt"
          placeholder="Không giới hạn"
        />
        <NumberField control={control} name="perUserLimit" label="Lượt mỗi khách *" suffix="lượt" />
        <DatePickerField
          control={control}
          name="startDate"
          label="Ngày bắt đầu *"
          {...PROMOTION_DATE_RANGE}
        />
        <DatePickerField
          control={control}
          name="endDate"
          label="Ngày kết thúc (hết ngày) *"
          {...PROMOTION_DATE_RANGE}
        />
      </div>
    </FormDialog>
  );
}
