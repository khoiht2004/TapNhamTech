import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { loggedOut } from "./auth.slice";

/** Chỉ giữ trạng thái đóng/mở. Hàng trong giỏ nằm ở server theo từng tài khoản (services/cart.service.ts) */
const cartSlice = createSlice({
  name: "cart",
  initialState: { isOpen: false },
  reducers: {
    setCartOpen: (state, action: PayloadAction<boolean>) => {
      state.isOpen = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(loggedOut, (state) => {
      state.isOpen = false;
    });
  },
});

export const { setCartOpen } = cartSlice.actions;
export default cartSlice.reducer;
