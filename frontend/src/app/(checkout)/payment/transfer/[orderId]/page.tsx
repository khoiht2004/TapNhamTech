import type { Metadata } from "next";
import { TransferView } from "./_components/transfer-view";

export const metadata: Metadata = { title: "Thanh toán chuyển khoản", robots: { index: false } };

// PrivateGuard chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function PaymentTransferPage() {
  return <TransferView />;
}
