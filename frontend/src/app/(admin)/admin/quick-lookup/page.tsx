import type { Metadata } from "next";
import { QuickLookupView } from "./_components/quick-lookup-view";

export const metadata: Metadata = { title: "Tra cứu nhanh sản phẩm" };
export const instant = false;

export default function AdminQuickLookupPage() {
  return <QuickLookupView />;
}
