import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { KEEP_FIELDS } from "@/lib/form";
import { useUpdateStoreInfoMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { StoreSetting } from "@/types";
import { storeInfoSchema, type StoreInfoForm } from "@/validations/admin.schema";

export function useStoreInfoForm(info: StoreSetting) {
  const [update, { isLoading }] = useUpdateStoreInfoMutation();
  const form = useForm<StoreInfoForm>({ resolver: zodResolver(storeInfoSchema), defaultValues: info });

  const onSubmit = form.handleSubmit(async (body) => {
    try {
      form.reset(await update(body).unwrap(), KEEP_FIELDS);
      toast.success("Đã lưu, trang bán hàng hiển thị thông tin mới ngay");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được thông tin cửa hàng"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isLoading,
    /** Giá trị đang gõ, dùng cho khung xem trước */
    preview: { ...info, ...useWatch({ control: form.control }) },
  };
}
