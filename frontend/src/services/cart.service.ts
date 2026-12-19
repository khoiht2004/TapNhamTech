import { apiSlice } from "@/store/api-slice";
import type { AddCartItemBody, Cart } from "@/types";
import { unwrapData } from "./base-query";

export const cartService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** Tham số userId chỉ để tách cache theo tài khoản (server lấy user từ token) */
    getCart: builder.query<Cart, string>({
      query: () => "/cart",
      transformResponse: unwrapData<Cart>,
      providesTags: ["Cart"],
    }),
    addCartItem: builder.mutation<Cart, AddCartItemBody>({
      query: (body) => ({ url: "/cart/items", method: "POST", body }),
      transformResponse: unwrapData<Cart>,
      invalidatesTags: ["Cart", "Checkout"],
    }),
    updateCartItem: builder.mutation<Cart, { id: string; quantity: number }>({
      query: ({ id, quantity }) => ({ url: `/cart/items/${id}`, method: "PATCH", body: { quantity } }),
      transformResponse: unwrapData<Cart>,
      invalidatesTags: ["Cart", "Checkout"],
    }),
    removeCartItem: builder.mutation<Cart, string>({
      query: (id) => ({ url: `/cart/items/${id}`, method: "DELETE" }),
      transformResponse: unwrapData<Cart>,
      invalidatesTags: ["Cart", "Checkout"],
    }),
  }),
});

export const {
  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
} = cartService;
