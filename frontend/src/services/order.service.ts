import { apiSlice } from "@/store/api-slice";
import type {
  CouponOption,
  CreateOrderBody,
  OrderDetail,
  OrderList,
  OrderListParams,
  OrderPreview,
  PreviewOrderBody,
  Store,
} from "@/types";
import { unwrapData } from "./base-query";

/** userId chỉ để tách cache theo tài khoản (server lấy user từ token) */
type ByUser<T> = { userId: string; params: T };

export const orderService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStores: builder.query<Store[], void>({
      query: () => "/orders/stores",
      transformResponse: unwrapData<Store[]>,
    }),
    getCoupons: builder.query<CouponOption[], string>({
      query: () => "/orders/coupons",
      transformResponse: unwrapData<CouponOption[]>,
      providesTags: ["Order"],
    }),
    previewOrder: builder.query<OrderPreview, ByUser<PreviewOrderBody>>({
      query: ({ params }) => ({ url: "/orders/preview", method: "POST", body: params }),
      transformResponse: unwrapData<OrderPreview>,
      providesTags: ["Checkout"],
    }),
    createOrder: builder.mutation<{ id: string; code: string }, CreateOrderBody>({
      query: (body) => ({ url: "/orders", method: "POST", body }),
      transformResponse: unwrapData<{ id: string; code: string }>,
      // Không invalidate "Checkout": trang thanh toán sẽ nháy "đơn trống" trước khi chuyển trang
      invalidatesTags: (result) => (result ? ["Order", "Cart", "Coupon"] : []),
    }),
    getOrders: builder.query<OrderList, ByUser<OrderListParams>>({
      query: ({ params }) => ({ url: "/orders", params }),
      transformResponse: unwrapData<OrderList>,
      providesTags: ["Order"],
    }),
    getOrder: builder.query<OrderDetail, ByUser<{ id: string }>>({
      query: ({ params }) => `/orders/${encodeURIComponent(params.id)}`,
      transformResponse: unwrapData<OrderDetail>,
      providesTags: ["Order"],
    }),
    cancelOrder: builder.mutation<OrderDetail, { id: string; reason: string }>({
      query: ({ id, reason }) => ({ url: `/orders/${id}/cancel`, method: "POST", body: { reason } }),
      transformResponse: unwrapData<OrderDetail>,
      invalidatesTags: ["Order"],
    }),
    reorder: builder.mutation<{ added: number; skipped: string[] }, string>({
      query: (id) => ({ url: `/orders/${id}/reorder`, method: "POST" }),
      transformResponse: unwrapData<{ added: number; skipped: string[] }>,
      invalidatesTags: ["Cart", "Checkout"],
    }),
  }),
});

export const {
  useGetStoresQuery,
  useGetCouponsQuery,
  usePreviewOrderQuery,
  useCreateOrderMutation,
  useGetOrdersQuery,
  useGetOrderQuery,
  useCancelOrderMutation,
  useReorderMutation,
} = orderService;
