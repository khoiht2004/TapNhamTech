import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "@/types";

/**
 * Các dòng hàng đang chờ thanh toán. Tách khỏi giỏ hàng để "Mua ngay"
 * chỉ thanh toán đúng sản phẩm đó, không kéo theo hàng có sẵn trong giỏ.
 */
type CheckoutState = { items: CartItem[] };

const initialState: CheckoutState = { items: [] };

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    setCheckoutItems: (state, action: PayloadAction<CartItem[]>) => {
      state.items = action.payload;
    },
  },
});

export const { setCheckoutItems } = checkoutSlice.actions;
export default checkoutSlice.reducer;
