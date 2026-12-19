import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSuccess } from "./_components/payment-success";

export const metadata: Metadata = { title: "Đặt hàng thành công", robots: { index: false } };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function PaymentSuccessPage() {
  return (
    <Suspense>
      <PaymentSuccess />
    </Suspense>
  );
}
