"use client";

import { ShoppingCartIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";

export function CartButton() {
  const { totalQuantity, setOpen } = useCart();

  return (
    <Button variant="ghost" className="h-10 gap-2 px-4 relative" onClick={() => setOpen(true)} aria-label="Mở giỏ hàng">
      <ShoppingCartIcon className="size-5" aria-hidden />
      <span className="hidden typo-label-lg sm:inline">Giỏ hàng</span>
      {totalQuantity > 0 && (
        <span className="rounded-full bg-sale px-1.5 py-0.5 typo-label-md text-on-sale tabular-nums absolute -top-1/2 right-0 translate-y-1/2">
          {totalQuantity}
        </span>
      )}
    </Button>
  );
}
