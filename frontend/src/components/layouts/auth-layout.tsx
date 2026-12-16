import type { ReactNode } from "react";
import { GuestGuard } from "@/components/guards/guest-guard";
import { AuthHeader } from "./header/auth-header";

/** Trang auth: header tối giản + form căn giữa. Đã đăng nhập thì chuyển về trang chủ */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <GuestGuard>
      <div className="flex min-h-svh flex-col">
        <AuthHeader />
        <main className="flex flex-1 items-center justify-center p-4 sm:p-8">{children}</main>
      </div>
    </GuestGuard>
  );
}
