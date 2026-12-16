import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/services/base-query";
import { useRegisterMutation } from "@/services/auth.service";
import { registerSchema, type RegisterForm } from "@/validations/auth.schema";

export function useRegisterForm() {
  const router = useRouter();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", phone: "", email: "", password: "", confirmPassword: "", agreeTerms: true },
  });

  const onSubmit = form.handleSubmit(async ({ name, phone, email, password }) => {
    try {
      const data = await registerUser({ name, phone, email, password }).unwrap();
      toast.success(data.message);
      router.push(`${routes.verifyEmail}?email=${encodeURIComponent(data.email)}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Đăng ký thất bại"));
    }
  });

  return { form, onSubmit, isLoading };
}
