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
    /** quantity mặc định 1; cùng lineId thì cộng dồn */
    addItem: (state, action: PayloadAction<Omit<CartItem, "quantity"> & { quantity?: number }>) => {
      const { quantity = 1, ...item } = action.payload;
      const existing = state.items.find((i) => i.lineId === item.lineId);
      if (existing) existing.quantity += quantity;
      else state.items.push({ ...item, quantity });
    },
    /** payload = lineId */
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.lineId !== action.payload);
    },
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
  },
});

export const { addItem, removeItem, setCartOpen } = cartSlice.actions;
export default cartSlice.reducer;
