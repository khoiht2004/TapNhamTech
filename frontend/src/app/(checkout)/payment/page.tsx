import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSkeleton } from "./_components/payment-skeleton";
import { PaymentView } from "./_components/payment-view";

export const metadata: Metadata = { title: "Thanh toán", robots: { index: false } };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function PaymentPage() {
  return (
    <Suspense fallback={<PaymentSkeleton />}>
      <PaymentView />
    </Suspense>
  );
}
