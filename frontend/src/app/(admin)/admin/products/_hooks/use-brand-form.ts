import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useSaveBrandMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminBrand } from "@/types";
import { brandSchema, type BrandForm } from "@/validations/admin.schema";

export function useBrandForm(brand: AdminBrand | null, onSaved: () => void) {
  const [save, { isLoading }] = useSaveBrandMutation();
  const form = useForm<BrandForm>({
    resolver: zodResolver(brandSchema),
    defaultValues: { name: brand?.name ?? "", logoUrl: brand?.logoUrl ?? null },
  });

  const onSubmit = form.handleSubmit(async (body) => {
    try {
      await save({ id: brand?.id ?? null, body }).unwrap();
      toast.success(brand ? "Đã cập nhật thương hiệu" : `Đã thêm thương hiệu ${body.name}`);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được thương hiệu"));
    }
  });

  return { form, onSubmit, isSaving: isLoading };
}
