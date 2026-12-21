import { useState } from "react";
import { toast } from "sonner";
import { useGetAdminCategoriesQuery, useSetCategoryActiveMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminCategory } from "@/types";

export type CategoryTree = AdminCategory & {
  children: AdminCategory[];
  /** Gồm cả sản phẩm trong danh mục con */
  totalProducts: number;
};

export function toCategoryTree(categories: AdminCategory[]): CategoryTree[] {
  return categories
    .filter((c) => c.parentId === null)
    .map((root) => {
      const children = categories.filter((c) => c.parentId === root.id);
      return {
        ...root,
        children,
        totalProducts: children.reduce((sum, c) => sum + c.productCount, root.productCount),
      };
    });
}

/** Danh sách danh mục, mở form thêm/sửa, ẩn/hiện */
export function useCategories() {
  const { data, isError, refetch } = useGetAdminCategoriesQuery();
  const [setActive, { isLoading: isToggling }] = useSetCategoryActiveMutation();
  /** undefined = đóng form, null = thêm mới */
  const [editing, setEditing] = useState<AdminCategory | null | undefined>(undefined);

  const toggleActive = async ({ id, name, isActive }: AdminCategory) => {
    try {
      await setActive({ id, isActive: !isActive }).unwrap();
      toast.success(isActive ? `Đã ẩn danh mục ${name}` : `Đã hiện lại danh mục ${name}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái danh mục"));
    }
  };

  return {
    categories: data,
    tree: toCategoryTree(data ?? []),
    isError: isError && !data,
    retry: () => void refetch(),
    editing,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeForm: () => setEditing(undefined),
    toggleActive,
    isToggling,
  };
}
