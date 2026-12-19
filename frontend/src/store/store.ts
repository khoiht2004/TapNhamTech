import { configureStore } from "@reduxjs/toolkit";
import { apiSlice } from "./api-slice";
import authReducer from "./slices/auth.slice";
import cartReducer from "./slices/cart.slice";
import loginPromptReducer from "./slices/login-prompt.slice";

/**
 * Next.js: tạo store theo từng request/instance (không export 1 store global),
 * tránh rò rỉ state giữa các user khi render trên server.
 */
export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      cart: cartReducer,
      loginPrompt: loginPromptReducer,
      [apiSlice.reducerPath]: apiSlice.reducer,
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(apiSlice.middleware),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
