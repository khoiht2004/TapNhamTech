import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/form/auth-card";
import { VerifyEmailForm } from "./_components/verify-email-form";

export const metadata: Metadata = { title: "Xác thực email" };

export default function VerifyEmailPage() {
  return (
    <AuthCard title="Xác thực email" description="Nhập mã 6 số đã được gửi tới email của bạn">
      <Suspense>
        <VerifyEmailForm />
      </Suspense>
    </AuthCard>
  );
}
