import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSaveCategoryMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminCategory } from "@/types";
import { categorySchema, type CategoryForm } from "@/validations/admin.schema";
import type { CategoryTree } from "./use-categories";

/** Radix Select không nhận giá trị rỗng */
const ROOT_CATEGORY = "root";

export function useCategoryForm(category: AdminCategory | null, tree: CategoryTree[], onSaved: () => void) {
  const [save, { isLoading }] = useSaveCategoryMutation();
  const form = useForm<CategoryForm>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      parentId: category?.parentId ?? ROOT_CATEGORY,
      imageUrl: category?.imageUrl ?? null,
    },
  });

  const hasChildren = tree.some((root) => root.id === category?.id && root.children.length > 0);

  const onSubmit = form.handleSubmit(async ({ name, parentId, imageUrl }) => {
    try {
      const body = { name, imageUrl, parentId: parentId === ROOT_CATEGORY ? null : parentId };
      await save({ id: category?.id ?? null, body }).unwrap();
      toast.success(category ? "Đã cập nhật danh mục" : `Đã thêm danh mục ${name}`);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được danh mục"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isLoading,
    /** Chỉ có 2 cấp: danh mục đang có con thì không làm con của danh mục khác được */
    hasChildren,
    parentOptions: [
      { code: ROOT_CATEGORY, name: "Không có (danh mục gốc)" },
      ...tree.filter((root) => root.id !== category?.id).map((root) => ({ code: root.id, name: root.name })),
    ],
  };
}
