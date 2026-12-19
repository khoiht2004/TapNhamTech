import type { ReactNode } from "react";
import { PrivateGuard } from "@/components/guards/private-guard";
import { CheckoutHeader } from "./header/checkout-header";

/** Trang thanh toán: header tối giản để khách tập trung đặt hàng, bắt buộc đăng nhập */
export function CheckoutLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <CheckoutHeader />
      <main className="container-page flex flex-1 flex-col py-6 sm:py-8">
        <PrivateGuard>{children}</PrivateGuard>
      </main>
    </div>
  );
}
