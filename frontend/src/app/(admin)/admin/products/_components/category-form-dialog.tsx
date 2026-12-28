"use client";

import { Controller } from "react-hook-form";
import { FormDialog } from "@/components/admin/form-dialog";
import { ImageField } from "@/components/admin/image-field";
import { FormField } from "@/components/form/form-field";
import { SelectField } from "@/components/form/select-field";
import type { AdminCategory } from "@/types";
import type { CategoryTree } from "../_hooks/use-categories";
import { useCategoryForm } from "../_hooks/use-category-form";

type CategoryFormDialogProps = {
  /** null = thêm mới */
  category: AdminCategory | null;
  tree: CategoryTree[];
  onClose: () => void;
};

export function CategoryFormDialog({ category, tree, onClose }: CategoryFormDialogProps) {
  const { form, onSubmit, isSaving, hasChildren, parentOptions } = useCategoryForm(
    category,
    tree,
    onClose,
  );

  return (
    <FormDialog
      title={category ? "Sửa danh mục" : "Thêm danh mục mới"}
      submitLabel={category ? "Lưu thay đổi" : "Thêm danh mục"}
      isSaving={isSaving}
      onSubmit={onSubmit}
      onClose={onClose}
    >
      <FormField
        label="Tên danh mục *"
        placeholder="VD: Phụ kiện gaming"
        autoComplete="off"
        error={form.formState.errors.name?.message}
        {...form.register("name")}
      />
      <SelectField
        control={form.control}
        name="parentId"
        label="Danh mục cha"
        placeholder="Chọn danh mục cha"
        options={parentOptions}
        disabled={hasChildren}
      />
      {hasChildren && (
        <p className="text-on-surface-variant text-xs">
          Danh mục này đang có danh mục con nên không thể chuyển thành danh mục con.
        </p>
      )}
      <Controller
        control={form.control}
        name="imageUrl"
        render={({ field }) => (
          <ImageField
            label="Ảnh danh mục"
            folder="categories"
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />
    </FormDialog>
  );
}
