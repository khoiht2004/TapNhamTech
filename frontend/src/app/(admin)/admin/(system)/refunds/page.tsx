import type { Metadata } from "next";
import { RefundsView } from "./_components/refunds-view";

export const metadata: Metadata = { title: "Hoàn tiền" };
export const instant = false;

export default function AdminRefundsPage() {
  return <RefundsView />;
}
