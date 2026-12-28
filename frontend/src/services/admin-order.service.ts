import { apiSlice } from "@/store/api-slice";
import type {
  AdminOrder,
  AdminOrderDetail,
  AdminOrderListParams,
  DashboardOverview,
  OrderStats,
  OrderStatsPeriod,
  OrderStatus,
  Paginated,
} from "@/types";
import { unwrapData } from "./base-query";

/** Dashboard và đơn hàng trong trang quản trị */
export const adminOrderService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getDashboard: builder.query<DashboardOverview, void>({
      query: () => "/admin/dashboard",
      transformResponse: unwrapData<DashboardOverview>,
      providesTags: ["AdminOrder", "AdminProduct", "AdminUser"],
    }),
    getAdminOrders: builder.query<Paginated<AdminOrder>, AdminOrderListParams>({
      query: (params) => ({ url: "/admin/orders", params }),
      transformResponse: unwrapData<Paginated<AdminOrder>>,
      providesTags: ["AdminOrder"],
    }),
    getOrderStats: builder.query<OrderStats, OrderStatsPeriod>({
      query: (period) => ({ url: "/admin/orders/stats", params: { period } }),
      transformResponse: unwrapData<OrderStats>,
      providesTags: ["AdminOrder"],
    }),
    getAdminOrder: builder.query<AdminOrderDetail, string>({
      query: (id) => `/admin/orders/${encodeURIComponent(id)}`,
      transformResponse: unwrapData<AdminOrderDetail>,
      providesTags: ["AdminOrder"],
    }),
    updateOrderStatus: builder.mutation<AdminOrderDetail, { id: string; status: OrderStatus; reason?: string; storeId?: string }>({
      query: ({ id, ...body }) => ({ url: `/admin/orders/${id}/status`, method: "PATCH", body }),
      transformResponse: unwrapData<AdminOrderDetail>,
      // Lỗi cũng tải lại: thường là do người khác vừa đổi trạng thái. Hủy/trả hàng thì hoàn kho, suất sale, coupon
      invalidatesTags: ["AdminOrder", "AdminProduct", "FlashSale", "AdminCoupon", "AdminUser", "Catalog"],
    }),
  }),
});

export const {
  useGetDashboardQuery,
  useGetAdminOrdersQuery,
  useGetOrderStatsQuery,
  useGetAdminOrderQuery,
  useUpdateOrderStatusMutation,
} = adminOrderService;
