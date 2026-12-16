import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/form/auth-card";
import { LoginForm } from "./_components/login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <AuthCard title="Đăng nhập" description="Theo dõi đơn hàng, tích điểm bảo hành và săn Flash Sale.">
      {/* LoginForm dùng useSearchParams → cần Suspense để phần còn lại được prerender */}
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
