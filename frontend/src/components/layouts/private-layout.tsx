import type { ReactNode } from "react";
import { PrivateGuard } from "@/components/guards/private-guard";
import { PublicLayout } from "./public-layout";

/** Trang bắt buộc đăng nhập: giao diện giống PublicLayout, chưa đăng nhập thì chuyển về /login */
export function PrivateLayout({ children }: { children: ReactNode }) {
  return (
    <PublicLayout>
      <PrivateGuard>{children}</PrivateGuard>
    </PublicLayout>
  );
}
