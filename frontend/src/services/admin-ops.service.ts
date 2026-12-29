import { apiSlice } from "@/store/api-slice";
import type {
  AuditLogList,
  AuditLogListParams,
  NotificationList,
  QueueList,
  QueueListParams,
  QueueStats,
  UnreadSummary,
} from "@/types";
import { unwrapData } from "./base-query";

/** Thông báo (ADMIN + STAFF), hàng đợi và nhật ký thao tác (chỉ ADMIN) */
export const adminOpsService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUnreadNotifications: builder.query<UnreadSummary, void>({
      query: () => "/admin/notifications/unread",
      transformResponse: unwrapData<UnreadSummary>,
      providesTags: ["AdminNotification"],
    }),
    getNotifications: builder.query<NotificationList, void>({
      query: () => "/admin/notifications",
      transformResponse: unwrapData<NotificationList>,
      providesTags: ["AdminNotification"],
    }),
    markNotificationRead: builder.mutation<null, string>({
      query: (id) => ({ url: `/admin/notifications/${id}/read`, method: "POST" }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminNotification"],
    }),
    markAllNotificationsRead: builder.mutation<null, void>({
      query: () => ({ url: "/admin/notifications/read-all", method: "POST" }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminNotification"],
    }),

    getQueues: builder.query<QueueList, QueueListParams>({
      query: (params) => ({ url: "/admin/queues", params }),
      transformResponse: unwrapData<QueueList>,
      providesTags: ["AdminQueue"],
    }),
    getQueueStats: builder.query<QueueStats, void>({
      query: () => "/admin/queues/stats",
      transformResponse: unwrapData<QueueStats>,
      providesTags: ["AdminQueue"],
    }),
    retryQueueJob: builder.mutation<null, string>({
      query: (id) => ({ url: `/admin/queues/${id}/retry`, method: "POST" }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminQueue", "AdminAuditLog"],
    }),
    cancelQueueJob: builder.mutation<null, string>({
      query: (id) => ({ url: `/admin/queues/${id}/cancel`, method: "POST" }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminQueue", "AdminAuditLog"],
    }),

    getAuditLogs: builder.query<AuditLogList, AuditLogListParams>({
      query: (params) => ({ url: "/admin/audit-logs", params }),
      transformResponse: unwrapData<AuditLogList>,
      providesTags: ["AdminAuditLog"],
    }),
  }),
});

export const {
  useGetUnreadNotificationsQuery,
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  useGetQueuesQuery,
  useGetQueueStatsQuery,
  useRetryQueueJobMutation,
  useCancelQueueJobMutation,
  useGetAuditLogsQuery,
} = adminOpsService;
