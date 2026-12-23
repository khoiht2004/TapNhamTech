"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, Loader2Icon, ShoppingCartIcon, ShoppingCartPlus, Trash2Icon } from "lucide-react";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { routes } from "@/config/routes";
import { useCart } from "@/hooks/use-cart";
import { formatPrice } from "@/utils/format";

export function CartSheet() {
  const cart = useCart();
  const { items, subtotal, isOpen, setOpen } = cart;

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader className="border-b border-outline-variant">
          <SheetTitle className="flex items-center gap-2 typo-title-lg">
            <ShoppingCartIcon className="size-5 text-primary" aria-hidden />
            Giỏ hàng
            <SheetDescription>{items.length} sản phẩm</SheetDescription>
          </SheetTitle>
        </SheetHeader>

        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {cart.isLoading && (
            <li className="flex flex-1 items-center justify-center">
              <Loader2Icon className="size-6 animate-spin text-on-surface-variant" aria-label="Đang tải giỏ hàng" />
            </li>
          )}
          {cart.isError && (
            <li className="flex flex-1 flex-col items-center justify-center gap-3 text-sm text-on-surface-variant">
              Không tải được giỏ hàng
              <Button variant="outline" onClick={cart.retry}>
                Thử lại
              </Button>
            </li>
          )}
          {!cart.isLoading && !cart.isError && items.length === 0 && (
            <li className="flex-1 flex-col flex justify-center items-center text-center py-10 text-sm text-on-surface-variant">
              <ShoppingCartPlus className="size-16" aria-hidden />
              Giỏ hàng đang trống. Chọn vài món đồ công nghệ ưng ý nhé!
            </li>
          )}
          {items.map((item) => (
            <li key={item.id} className="flex gap-3 border-b border-outline-variant pb-4">
              {item.thumbnailUrl && (
                <Image
                  src={item.thumbnailUrl}
                  alt=""
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-sm border border-outline-variant object-contain"
                />
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start gap-2">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <Link
                      href={routes.product(item.slug)}
                      onClick={() => setOpen(false)}
                      className="line-clamp-2 typo-title-sm text-on-surface hover:text-primary"
                    >
                      {item.name}
                    </Link>
                    <span className="line-clamp-1 text-xs text-on-surface-variant">{item.variantName}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className="-mt-1.5 -mr-1.5 text-on-surface-variant hover:text-destructive"
                    aria-label={`Xóa ${item.name} khỏi giỏ`}
                    disabled={cart.isMutating}
                    onClick={() => cart.remove(item.id)}
                  >
                    <Trash2Icon />
                  </Button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="typo-title-sm text-primary tabular-nums">{formatPrice(item.unitPrice)}</span>
                  <QuantityStepper
                    size="sm"
                    label={item.name}
                    value={item.quantity}
                    max={item.maxQuantity}
                    disabled={cart.isMutating}
                    onChange={(quantity) => cart.changeQuantity(item.id, quantity)}
                  />
                </div>
                {item.quantity > item.maxQuantity && (
                  <p className="text-xs text-destructive">
                    {item.maxQuantity === 0
                      ? "Sản phẩm đã hết hàng, vui lòng xóa khỏi giỏ"
                      : `Chỉ còn ${item.maxQuantity} sản phẩm, vui lòng giảm số lượng`}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>

        <SheetFooter className="border-t border-outline-variant bg-surface-low">
          <div className="flex items-center justify-between">
            <span className="text-sm text-on-surface-variant">Tạm tính:</span>
            <span className="typo-headline-sm text-primary tabular-nums">{formatPrice(subtotal)}</span>
          </div>
          <Button className="h-11 w-full" disabled={!cart.canCheckout || cart.isMutating} onClick={cart.checkout}>
            Tiến hành đặt hàng
            <ArrowRightIcon aria-hidden />
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
