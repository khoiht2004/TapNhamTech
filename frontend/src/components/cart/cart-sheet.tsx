"use client";

import Image from "next/image";
import { ArrowRightIcon, ShoppingCartIcon, ShoppingCartPlus, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/utils/format";

export function CartSheet() {
  const { items, subtotal, isOpen, setOpen, remove } = useCart();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-outline-variant">
          <SheetTitle className="flex items-center gap-2 typo-title-lg">
            <ShoppingCartIcon className="size-5 text-primary" aria-hidden />
            Giỏ hàng
            <SheetDescription>{items.length} sản phẩm</SheetDescription>
          </SheetTitle>
        </SheetHeader>

        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {items.length === 0 && (
            <li className="flex-1 flex-col flex justify-center items-center text-center py-10 text-sm text-on-surface-variant">
              <ShoppingCartPlus className="size-16" aria-hidden />
              Giỏ hàng đang trống. Chọn vài món đồ công nghệ ưng ý nhé!
            </li>
          )}
          {items.map((item) => (
            <li key={item.lineId}className="flex items-center gap-3 border-b border-outline-variant pb-3">
              {item.thumbnailUrl && (
                <Image
                  src={item.thumbnailUrl}
                  alt={item.name}
                  width={56}
                  height={56}
                  className="size-14 rounded-sm border border-outline-variant object-contain"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="line-clamp-2 typo-title-sm text-on-surface">{item.name}</span>
                {item.variantName && (
                  <span className="line-clamp-1 text-xs text-on-surface-variant">{item.variantName}</span>
                )}
                <span className="text-sm text-primary tabular-nums">{formatPrice(item.unitPrice)}</span>
              </div>
              <span className="rounded-sm bg-surface-container px-2.5 py-1 typo-label-md tabular-nums">
                x{item.quantity}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Xóa ${item.name} khỏi giỏ`}
                onClick={() => remove(item.lineId)}
              >
                <Trash2Icon />
              </Button>
            </li>
          ))}
        </ul>

        <SheetFooter className="border-t border-outline-variant bg-surface-low">
          <div className="flex items-center justify-between">
            <span className="text-sm text-on-surface-variant">Tạm tính:</span>
            <span className="typo-headline-sm text-primary tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <Button className="h-11 w-full" disabled={items.length === 0}>
            Tiến hành đặt hàng
            <ArrowRightIcon aria-hidden />
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
