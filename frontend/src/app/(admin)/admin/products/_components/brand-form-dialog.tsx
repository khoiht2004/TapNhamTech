"use client";

import { Controller } from "react-hook-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { ImageField } from "@/components/admin/image-field";
import { FormField } from "@/components/form/form-field";
import type { AdminBrand } from "@/types";
import { useBrandForm } from "../_hooks/use-brand-form";

/** brand = null → thêm mới */
export function BrandFormDialog({ brand, onClose }: { brand: AdminBrand | null; onClose: () => void }) {
  const { form, onSubmit, isSaving } = useBrandForm(brand, onClose);

  return (
    <FormDialog
      title={brand ? "Sửa thương hiệu" : "Thêm thương hiệu mới"}
      submitLabel={brand ? "Lưu thay đổi" : "Thêm thương hiệu"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField
        label="Tên thương hiệu *"
        placeholder="VD: Logitech"
        autoComplete="off"
        error={form.formState.errors.name?.message}
        {...form.register("name")}
      />
      <Controller
        control={form.control}
        name="logoUrl"
        render={({ field }) => (
          <ImageField label="Logo" folder="brands" value={field.value} onChange={field.onChange} />
        )}
      />
    </FormDialog>
  );
}
