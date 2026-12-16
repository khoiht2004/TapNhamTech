import type { ReactNode } from "react";
import { CartSheet } from "@/components/cart/cart-sheet";
import { SiteFooter } from "./footer/site-footer";
import { SiteHeader } from "./header/site-header";

/** Trang không cần đăng nhập: header + nội dung + footer */
export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="container-page flex flex-1 flex-col gap-10 py-6">{children}</main>
      <SiteFooter />
      <CartSheet />
    </div>
  );
}
