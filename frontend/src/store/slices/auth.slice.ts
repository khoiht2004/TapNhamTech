import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { authService } from "@/services/auth.service";
import type { User } from "@/types";

type AuthState = {
  user: User | null;
  /** Đã kiểm tra phiên đăng nhập xong chưa (getMe trả về thành công hoặc lỗi) */
  isChecked: boolean;
};

const initialState: AuthState = {
  user: null,
  isChecked: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      state.user = action.payload;
    },
    /** Reducer phải pure → việc xóa token nằm ở tokenStorage.clear(), không đặt ở đây */
    loggedOut: (state) => {
      state.user = null;
      state.isChecked = true;
    },
    markChecked: (state) => {
      state.isChecked = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(authService.endpoints.getMe.matchFulfilled, (state, action) => {
        state.user = action.payload;
        state.isChecked = true;
      })
      .addMatcher(authService.endpoints.getMe.matchRejected, (state, action) => {
        // Bị hủy do skip/unsubscribe thì không tính là "chưa đăng nhập"
        if (action.meta.condition) return;
        state.user = null;
        state.isChecked = true;
      })
      .addMatcher(authService.endpoints.logout.matchFulfilled, (state) => {
        state.user = null;
      });
  },
});

export const { setUser, loggedOut, markChecked } = authSlice.actions;
export default authSlice.reducer;
