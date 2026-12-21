"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/form/form-field";
import { SelectField } from "@/components/form/select-field";
import type { StoreBranch } from "@/types";
import { useBranchForm } from "../_hooks/use-branch-form";

type BranchFormDialogProps = {
  /** null = thêm mới */
  branch: StoreBranch | null;
  onClose: () => void;
};

export function BranchFormDialog({ branch, onClose }: BranchFormDialogProps) {
  const { form, onSubmit, isSaving, ...location } = useBranchForm(branch, onClose);
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <FormDialog
      title={branch ? "Sửa chi nhánh" : "Thêm chi nhánh"}
      submitLabel={branch ? "Lưu thay đổi" : "Thêm chi nhánh"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      {/* id riêng: form thông tin cửa hàng phía sau cũng có ô "name" */}
      <FormField
        id="branch-name"
        label="Tên chi nhánh *"
        placeholder="VD: Cửa hàng TNT Đà Nẵng"
        autoComplete="off"
        error={errors.name?.message}
        {...register("name")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          control={control}
          name="provinceCode"
          label="Tỉnh / Thành phố *"
          placeholder="Chọn tỉnh / thành phố"
          options={location.provinces}
          onValueChange={location.resetWard}
        />
        <SelectField
          control={control}
          name="wardCode"
          label="Phường / Xã *"
          placeholder="Chọn phường / xã"
          options={location.wards}
          disabled={!location.canPickWard}
        />
      </div>
      <FormField
        label="Số nhà, tên đường *"
        autoComplete="off"
        error={errors.street?.message}
        {...register("street")}
      />
    </FormDialog>
  );
}
