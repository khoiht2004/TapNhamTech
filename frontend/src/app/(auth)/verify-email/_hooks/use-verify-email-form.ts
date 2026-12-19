import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { useResendVerificationMutation, useVerifyEmailMutation } from "@/services/auth.service";
import { verifyEmailSchema, type VerifyEmailForm } from "@/validations/auth.schema";

export function useVerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [verifyEmail, { isLoading }] = useVerifyEmailMutation();
  const [resend, { isLoading: isResending }] = useResendVerificationMutation();

  const form = useForm<VerifyEmailForm>({
    resolver: zodResolver(verifyEmailSchema),
    // Next giữ lại state của trang đã mở (cacheComponents) nên defaultValues chỉ đúng ở lần vào đầu;
    // values thì điền lại form mỗi khi email trên URL đổi
    values: { email: searchParams.get("email") ?? "", code: "" },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      toast.success(await verifyEmail(values).unwrap());
      router.replace(routes.login);
    } catch (error) {
      toast.error(getErrorMessage(error, "Xác thực thất bại"));
    }
  });

  const onResend = async () => {
    if (!(await form.trigger("email"))) return;
    try {
      toast.success(await resend({ email: form.getValues("email") }).unwrap());
    } catch (error) {
      toast.error(getErrorMessage(error, "Gửi lại mã thất bại"));
    }
  };

  return { form, onSubmit, onResend, isLoading, isResending };
}
