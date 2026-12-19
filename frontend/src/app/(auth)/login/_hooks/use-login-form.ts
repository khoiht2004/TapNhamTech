import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { authService, useLoginMutation } from "@/services/auth.service";
import { useAppDispatch } from "@/store/hooks";
import { getRedirectPath } from "@/utils/redirect-path";
import { tokenStorage } from "@/utils/token-storage";
import { loginSchema, type LoginForm } from "@/validations/auth.schema";

export function useLoginForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "khachhang1@gmail.com", password: "TapNham@123", remember: true },
  });

  const onSubmit = form.handleSubmit(async ({ email, password, remember }) => {
    try {
      const data = await login({ email, password }).unwrap();
      tokenStorage.save(data, remember);
      // Bỏ user cũ trong cache, lấy lại /auth/me bằng token mới
      dispatch(authService.util.invalidateTags(["User"]));
      toast.success("Đăng nhập thành công");
      router.replace(getRedirectPath());
    } catch (error) {
      toast.error(getErrorMessage(error, "Đăng nhập thất bại"));
      // Tài khoản chưa xác thực email → sang trang nhập OTP
      if ((error as { status?: number }).status === 403) {
        router.push(`${routes.verifyEmail}?email=${encodeURIComponent(email)}`);
      }
    }
  });

  const notifyComingSoon = (feature: string) => toast.info(`${feature} đang được phát triển`);

  return { form, onSubmit, isLoading, notifyComingSoon };
}
