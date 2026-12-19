import { toast } from "sonner";
import { addItem, removeItem, setCartOpen } from "@/store/slices/cart.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ProductCard, ProductDetail, ProductVariant } from "@/types";
import { toCartItem } from "@/utils/cart-item";

export function useCart() {
  const dispatch = useAppDispatch();
  const { items, isOpen } = useAppSelector((state) => state.cart);

  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  /** Thêm từ thẻ sản phẩm (chưa chọn phiên bản) */
  const addProduct = (product: ProductCard) => {
    dispatch(
      addItem({
        lineId: product.id,
        productId: product.id,
        name: product.name,
        slug: product.slug,
        thumbnailUrl: product.thumbnailUrl,
        unitPrice: product.salePrice ?? product.price,
      }),
    );
    toast.success("Đã thêm vào giỏ hàng", { description: product.name });
  };

  /** Thêm đúng phiên bản đã chọn ở trang chi tiết */
  const addVariant = (product: ProductDetail, variant: ProductVariant, quantity: number, silent = false) => {
    dispatch(addItem(toCartItem(product, variant, quantity)));
    if (!silent) toast.success("Đã thêm vào giỏ hàng", { description: `${product.name} · ${variant.name}` });
  };

  return {
    items,
    totalQuantity,
    subtotal,
    isOpen,
    addProduct,
    addVariant,
    remove: (lineId: string) => dispatch(removeItem(lineId)),
    setOpen: (open: boolean) => dispatch(setCartOpen(open)),
  };
}
