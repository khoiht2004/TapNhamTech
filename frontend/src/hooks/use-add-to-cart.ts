import { toast } from "sonner";
import { useRequireLogin } from "@/hooks/use-login-prompt";
import { getErrorMessage } from "@/services/base-query";
import { useAddCartItemMutation } from "@/services/cart.service";
import type { AddCartItemBody } from "@/types";

/** Tách khỏi useCart để mỗi thẻ sản phẩm không render lại khi giỏ hàng đổi */
export function useAddToCart() {
  const requireLogin = useRequireLogin();
  const [addItem, { isLoading }] = useAddCartItemMutation();

  const addToCart = async (body: AddCartItemBody, description: string) => {
    if (!requireLogin()) return;
    try {
      await addItem(body).unwrap();
      toast.success("Đã thêm vào giỏ hàng", { description });
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thêm được vào giỏ hàng"));
    }
  };

  return { addToCart, isAdding: isLoading };
}
