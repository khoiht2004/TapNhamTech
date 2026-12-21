import type { Metadata } from "next";
import { BankView } from "./_components/bank-view";

export const metadata: Metadata = { title: "Ngân hàng chuyển khoản" };
export const instant = false;

export default function AdminBankPage() {
  return <BankView />;
}
