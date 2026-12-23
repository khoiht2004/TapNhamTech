"use client";

import { MenuIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useToggle } from "@/hooks/use-toggle";
import { AdminNav } from "./admin-nav";

/** Dưới 1024px: thanh bên thu vào menu trượt */
export function AdminMobileNav() {
  const [open, , setOpen] = useToggle();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          className="size-11 shrink-0 lg:hidden"
          aria-label="Mở menu quản trị"
        >
          <MenuIcon className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" showCloseButton={false} className="bg-surface-lowest gap-0 p-0">
        <SheetTitle className="sr-only">Menu quản trị</SheetTitle>
        <SheetDescription className="sr-only">Chọn trang cần mở</SheetDescription>
        <SheetClose asChild>
          <Button
            variant="ghost"
            className="absolute top-2.5 right-2 z-10 size-11"
            aria-label="Đóng menu"
          >
            <XIcon className="size-5" aria-hidden />
          </Button>
        </SheetClose>
        <AdminNav onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
