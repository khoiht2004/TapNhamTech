import { apiSlice } from "@/store/api-slice";
import type { CouponWallet } from "@/types";
import { unwrapData } from "./base-query";

export const couponService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    /** Tham số userId chỉ để tách cache theo tài khoản */
    getMyCoupons: builder.query<CouponWallet, string>({
      query: () => "/coupons/mine",
      transformResponse: unwrapData<CouponWallet>,
      providesTags: ["Coupon", "Order"],
    }),
    saveMyCoupon: builder.mutation<{ code: string }, string>({
      query: (code) => ({ url: "/coupons/mine", method: "POST", body: { code } }),
      transformResponse: unwrapData<{ code: string }>,
      invalidatesTags: ["Coupon"],
    }),
  }),
});

export const { useGetMyCouponsQuery, useSaveMyCouponMutation } = couponService;
