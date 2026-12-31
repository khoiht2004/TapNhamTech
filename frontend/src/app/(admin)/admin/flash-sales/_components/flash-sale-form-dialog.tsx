"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { DatePickerField } from "@/components/form/date-picker-field";
import { FormField } from "@/components/form/form-field";
import { TextareaField } from "@/components/form/textarea-field";
import { PROMOTION_DATE_RANGE } from "@/config/admin-status";
import type { FlashSale } from "@/types";
import { useFlashSaleForm } from "../_hooks/use-flash-sale-form";

type FlashSaleFormDialogProps = {
  /** null = tạo mới */
  sale: FlashSale | null;
  onSaved: (id: string) => void;
  onClose: () => void;
};

export function FlashSaleFormDialog({ sale, onSaved, onClose }: FlashSaleFormDialogProps) {
  const { form, onSubmit, isSaving } = useFlashSaleForm(sale, onSaved);
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <FormDialog
      title={sale ? "Sửa đợt sale" : "Tạo đợt sale mới"}
      description="Tên đợt hiện trên trang chủ. Hết giờ, giá tự động về bình thường."
      submitLabel={sale ? "Lưu thay đổi" : "Tạo đợt sale"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField
        label="Tên đợt *"
        placeholder="VD: Flash Sale cuối tuần"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <TextareaField
        label="Mô tả trên thanh đầu trang"
        placeholder="VD: Siêu sale 12.12 — Giảm đến 25% linh kiện PC & laptop"
        rows={2}
        maxLength={150}
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3">
        <DatePickerField
          control={control}
          name="startDate"
          label="Ngày bắt đầu *"
          {...PROMOTION_DATE_RANGE}
        />
        <FormField
          label="Giờ bắt đầu *"
          type="time"
          error={errors.startTime?.message}
          {...register("startTime")}
        />
        <DatePickerField
          control={control}
          name="endDate"
          label="Ngày kết thúc *"
          {...PROMOTION_DATE_RANGE}
        />
        <FormField
          label="Giờ kết thúc *"
          type="time"
          error={errors.endTime?.message}
          {...register("endTime")}
        />
      </div>
    </FormDialog>
  );
}
