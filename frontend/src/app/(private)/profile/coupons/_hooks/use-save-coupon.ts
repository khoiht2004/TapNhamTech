import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import { useSaveMyCouponMutation } from "@/services/coupon.service";
import { saveCouponSchema, type SaveCouponForm } from "@/validations/coupon.schema";

export function useSaveCoupon(onSaved: () => void) {
  const [save, { isLoading }] = useSaveMyCouponMutation();
  const form = useForm<SaveCouponForm>({ resolver: zodResolver(saveCouponSchema), defaultValues: { code: "" } });

  const onSubmit = form.handleSubmit(async ({ code }) => {
    try {
      await save(code).unwrap();
      toast.success(`Đã lưu mã ${code} vào kho`);
      form.reset({ code: "" }, KEEP_FIELDS);
      onSaved();
    } catch (error) {
      // Lỗi nằm ngay dưới ô nhập để khách sửa mã
      form.setError("code", { message: getErrorMessage(error, "Không lưu được mã") });
    }
  });

  return { form, onSubmit, isSaving: isLoading };
}
