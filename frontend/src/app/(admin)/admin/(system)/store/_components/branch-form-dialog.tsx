"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { FormField } from "@/components/form/form-field";
import { LocationSelectFields } from "@/components/address/location-select-fields";
import type { StoreBranch } from "@/types";
import { useBranchForm } from "../_hooks/use-branch-form";

type BranchFormDialogProps = {
  /** null = thêm mới */
  branch: StoreBranch | null;
  onClose: () => void;
};

export function BranchFormDialog({ branch, onClose }: BranchFormDialogProps) {
  const { form, onSubmit, isSaving, location, resetWard } = useBranchForm(branch, onClose);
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
        <LocationSelectFields control={control} location={location} onProvinceChange={resetWard} />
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
