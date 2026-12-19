"use client";

import { LogInIcon, ShoppingBagIcon, UserRoundPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useLoginPrompt } from "@/hooks/use-login-prompt";

export function LoginPromptDialog() {
  const { isOpen, close, goToLogin, goToRegister } = useLoginPrompt();

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="gap-5 py-6 px-12 sm:max-w-md flex flex-col items-center">
        <DialogHeader className="items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-success-container text-primary">
            <ShoppingBagIcon className="size-7" aria-hidden />
          </span>
          <DialogTitle className="typo-title-lg">Đăng nhập để mua hàng</DialogTitle>
          <DialogDescription className="text-pretty">
            Vui lòng đăng nhập tài khoản để xem ưu đãi và thanh toán dễ dàng hơn.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-2">
          <Button variant="outline" className="h-11" onClick={goToRegister}>
            <UserRoundPlus aria-hidden />
            Đăng ký
          </Button>
          <Button className="h-11" onClick={goToLogin}>
            <LogInIcon aria-hidden />
            Đăng nhập
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
