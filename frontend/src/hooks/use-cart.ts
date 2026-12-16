import { toast } from "sonner";
import { addItem, removeItem, setCartOpen } from "@/store/slices/cart.slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { ProductCard } from "@/types";

export function useCart() {
  const dispatch = useAppDispatch();
  const { items, isOpen } = useAppSelector((state) => state.cart);

  const totalQuantity = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const addProduct = (product: ProductCard) => {
    dispatch(
      addItem({
        productId: product.id,
        name: product.name,
        slug: product.slug,
        thumbnailUrl: product.thumbnailUrl,
        unitPrice: product.salePrice ?? product.price,
      }),
    );
    toast.success("Đã thêm vào giỏ hàng", { description: product.name });
  };

  return {
    items,
    totalQuantity,
    subtotal,
    isOpen,
    addProduct,
    remove: (productId: string) => dispatch(removeItem(productId)),
    setOpen: (open: boolean) => dispatch(setCartOpen(open)),
  };
}
