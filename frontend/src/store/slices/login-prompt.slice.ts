import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

type LoginPromptState = {
  isOpen: boolean;
  /** Đường dẫn quay lại sau khi đăng nhập; null = trang đang xem */
  redirect: string | null;
};

const initialState: LoginPromptState = { isOpen: false, redirect: null };

const loginPromptSlice = createSlice({
  name: "loginPrompt",
  initialState,
  reducers: {
    openLoginPrompt: (state, action: PayloadAction<string | null>) => {
      state.isOpen = true;
      state.redirect = action.payload;
    },
    closeLoginPrompt: (state) => {
      state.isOpen = false;
    },
  },
});

export const { openLoginPrompt, closeLoginPrompt } = loginPromptSlice.actions;
export default loginPromptSlice.reducer;
