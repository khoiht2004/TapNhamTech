import type { Metadata } from "next";
import { AuthCard } from "@/components/form/auth-card";
import { RegisterForm } from "./_components/register-form";

export const metadata: Metadata = { title: "Đăng ký tài khoản" };

export default function RegisterPage() {
  return (
    <AuthCard title="Đăng ký" description="Tạo tài khoản để nhận ưu đãi thành viên.">
      <RegisterForm />
    </AuthCard>
  );
}
