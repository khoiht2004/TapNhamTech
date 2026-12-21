import type { Metadata } from "next";
import { StoreView } from "./_components/store-view";

export const metadata: Metadata = { title: "Thông tin cửa hàng" };
export const instant = false;

export default function AdminStorePage() {
  return <StoreView />;
}
