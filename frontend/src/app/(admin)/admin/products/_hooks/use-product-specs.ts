import { useFieldArray, useFormState, useWatch, type UseFormReturn } from "react-hook-form";
import { toast } from "sonner";
import { useGetSpecLabelsQuery } from "@/services/admin-product.service";
import { MAX_SPECS, type ProductFormInput, type ProductFormOutput } from "@/validations/admin.schema";

export type ProductFormApi = UseFormReturn<ProductFormInput, unknown, ProductFormOutput>;
type SpecAction = "up" | "down" | "remove";

export const ADD_SPEC_ID = "spec-add";
export const specButtonId = (index: number, action: SpecAction) => `spec-${index}-${action}`;

/** Đổi chỗ hoặc xóa dòng làm nút vừa bấm mất focus → trả focus lại sau khi danh sách vẽ xong */
const focusAfterRender = (id: string) => setTimeout(() => document.getElementById(id)?.focus());

export function useProductSpecs({ control, getValues }: ProductFormApi) {
  const { fields, append, move, remove } = useFieldArray({ control, name: "specs" });
  // Tự theo dõi lỗi: `form` luôn là cùng 1 object nên React Compiler không vẽ lại khi lỗi đổi
  const { errors } = useFormState({ control, name: "specs" });
  const categoryId = useWatch({ control, name: "categoryId" });
  const { currentData: labels = [], isFetching } = useGetSpecLabelsQuery(categoryId, { skip: !categoryId });

  const addCommon = () => {
    const used = new Set(getValues("specs").map((s) => s.label.trim().toLowerCase()));
    const missing = labels
      .filter(({ label, isCommon }) => isCommon && !used.has(label.toLowerCase()))
      .slice(0, MAX_SPECS - fields.length);
    if (missing.length === 0) {
      toast.info(labels.length ? "Đã có đủ các mục thường dùng" : "Danh mục này chưa có sản phẩm nào để gợi ý");
      return;
    }
    append(
      missing.map(({ label }) => ({ label, value: "" })),
      { focusName: `specs.${fields.length}.value` },
    );
    toast.success(`Đã thêm ${missing.length} mục, bạn chỉ cần điền nội dung`);
  };

  return {
    specs: fields,
    errors: errors.specs,
    labels,
    hasCategory: Boolean(categoryId),
    isLoadingLabels: isFetching,
    isFull: fields.length >= MAX_SPECS,
    addCommon,
    addSpec: () => append({ label: "", value: "" }),
    moveUp: (index: number) => {
      move(index, index - 1);
      focusAfterRender(specButtonId(index - 1, index === 1 ? "down" : "up"));
    },
    moveDown: (index: number) => {
      move(index, index + 1);
      focusAfterRender(specButtonId(index + 1, index === fields.length - 2 ? "up" : "down"));
    },
    removeSpec: (index: number) => {
      remove(index);
      const next = Math.min(index, fields.length - 2);
      focusAfterRender(next < 0 ? ADD_SPEC_ID : specButtonId(next, "remove"));
    },
  };
}
