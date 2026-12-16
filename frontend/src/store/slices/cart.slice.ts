import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { CartItem } from "@/types";

/**
 * Giỏ hàng tạm phía client (chưa nối API Cart của backend).
 * Khi làm trang giỏ hàng sẽ đồng bộ với bảng carts/cart_items.
 */
type CartState = { items: CartItem[]; isOpen: boolean };

const initialState: CartState = { items: [], isOpen: false };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addItem: (state, action: PayloadAction<Omit<CartItem, "quantity">>) => {
      const existing = state.items.find((i) => i.productId === action.payload.productId);
      if (existing) existing.quantity += 1;
      else state.items.push({ ...action.payload, quantity: 1 });
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.productId !== action.payload);
    },
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
  },
});

export const { addItem, removeItem, setCartOpen } = cartSlice.actions;
export default cartSlice.reducer;
