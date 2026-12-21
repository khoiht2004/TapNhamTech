import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminLayout } from "@/components/layouts/admin/admin-layout";
import { APP_SHORT_NAME } from "@/constants";
import { getStoreInfo } from "@/lib/store-info";

export async function generateMetadata(): Promise<Metadata> {
  const shortName = (await getStoreInfo())?.shortName ?? APP_SHORT_NAME;
  return {
    title: { default: "Quản trị", template: `%s | Quản trị ${shortName}` },
    robots: { index: false, follow: false },
  };
}

// AdminLayout chỉ render trang khi đã đăng nhập → Next không kiểm tra instant navigation được
export const instant = false;

export default function Layout({ children }: { children: ReactNode }) {
  return <AdminLayout>{children}</AdminLayout>;
}
