import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useChangePasswordMutation } from "@/services/auth.service";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import { tokenStorage } from "@/utils/token-storage";
import { changePasswordSchema, type ChangePasswordForm } from "@/validations/auth.schema";

export function useChangePasswordForm() {
  const [changePassword, { isLoading }] = useChangePasswordMutation();

  const form = useForm<ChangePasswordForm>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { oldPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      // Mọi refresh token cũ đã bị xóa → phải lưu cặp mới, không thì phiên này cũng bị văng
      tokenStorage.save(await changePassword(values).unwrap());
      form.reset(undefined, KEEP_FIELDS);
      toast.success("Đổi mật khẩu thành công", { description: "Các thiết bị khác đã bị đăng xuất" });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được mật khẩu"));
    }
  });

  return { form, onSubmit, isLoading };
}
