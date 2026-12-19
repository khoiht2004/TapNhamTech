import type { ReactNode } from "react";
import { LoginPromptDialog } from "@/components/auth/login-prompt-dialog";
import { CartSheet } from "@/components/cart/cart-sheet";
import { SiteFooter } from "./footer/site-footer";
import { SiteHeader } from "./header/site-header";
import GoTopButton from "../common/go-top-btn";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="container-page flex flex-1 flex-col gap-10 pt-6 pb-24">{children}</main>
      <SiteFooter />

      {/* Giỏ hàng */}
      <CartSheet />

      {/* Nhắc đăng nhập khi bấm mua hàng */}
      <LoginPromptDialog />

      {/* Lên đầu trang */}
      <GoTopButton />
    </div>
  );
}
