import type { Metadata } from "next";
import { FlashSalesView } from "./_components/flash-sales-view";

export const metadata: Metadata = { title: "Flash Sale" };
export const instant = false;

export default function AdminFlashSalesPage() {
  return <FlashSalesView />;
}
