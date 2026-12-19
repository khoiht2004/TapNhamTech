import { skipToken } from "@reduxjs/toolkit/query/react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useRequireLogin } from "@/hooks/use-login-prompt";
import { getErrorMessage } from "@/services/base-query";
import { useGetCartQuery, useRemoveCartItemMutation, useUpdateCartItemMutation } from "@/services/cart.service";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCartOpen } from "@/store/slices/cart.slice";

/** Giỏ hàng của tài khoản đang đăng nhập. Chưa đăng nhập = giỏ trống */
export function useCart() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const requireLogin = useRequireLogin();
  const { user } = useCurrentUser();
  const isOpen = useAppSelector((state) => state.cart.isOpen);

  // currentData (không phải data): đổi tài khoản thì không hiện lại giỏ của người trước
  const { currentData: cart, isFetching, isError, refetch } = useGetCartQuery(user?.id ?? skipToken);
  const [updateItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const [removeItem, { isLoading: isRemoving }] = useRemoveCartItemMutation();

  const items = cart?.items ?? [];

  const setOpen = (open: boolean) => {
    if (open && !requireLogin()) return;
    dispatch(setCartOpen(open));
  };

  const changeQuantity = async (id: string, quantity: number) => {
    try {
      await updateItem({ id, quantity }).unwrap();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không cập nhật được số lượng"));
    }
  };

  const remove = async (id: string) => {
    try {
      await removeItem(id).unwrap();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không xóa được sản phẩm"));
    }
  };

  const checkout = () => {
    dispatch(setCartOpen(false));
    router.push(routes.payment());
  };

  return {
    items,
    totalQuantity: cart?.totalQuantity ?? 0,
    subtotal: cart?.subtotal ?? 0,
    isOpen,
    isLoading: isFetching && !cart,
    isError: isError && !cart,
    // Khóa nút tới khi giỏ mới về, tránh bấm nhanh tính trên số lượng cũ
    isMutating: isUpdating || isRemoving || (isFetching && Boolean(cart)),
    canCheckout: items.length > 0 && items.every((i) => i.quantity <= i.maxQuantity),
    setOpen,
    changeQuantity,
    remove,
    checkout,
    retry: () => void refetch(),
  };
}
