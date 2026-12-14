import type { Metadata } from "next";
import { AuthCard } from "@/components/form/auth-card";
import { RegisterForm } from "./_components/register-form";

export const metadata: Metadata = { title: "Đăng ký" };

export default function RegisterPage() {
  return (
    <AuthCard title="Tạo tài khoản" description="Điền thông tin để bắt đầu">
      <RegisterForm />
    </AuthCard>
  );
}
