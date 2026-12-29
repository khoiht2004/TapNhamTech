"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { NOTIFICATION_POLL_SCHEDULE } from "@/config/notification-poll";
import { usePollInterval } from "@/hooks/use-poll-interval";
import { adminOpsService, useGetUnreadNotificationsQuery } from "@/services/admin-ops.service";
import { useAppDispatch } from "@/store/hooks";

/**
 * Hỏi số thông báo chưa đọc theo khung giờ (chỉ khi tab đang mở).
 * Có thông báo chưa đọc mới hơn lần trước → đơn mới thì toast, và tải lại danh sách đơn.
 */
export function useNotificationPolling() {
  const dispatch = useAppDispatch();
  const pollingInterval = usePollInterval(NOTIFICATION_POLL_SCHEDULE);
  const query = useGetUnreadNotificationsQuery(undefined, {
    pollingInterval,
    skipPollingIfUnfocused: true,
  });
  const lastSeenId = useRef<string | null | undefined>(undefined);

  const latest = query.data?.latest ?? null;
  useEffect(() => {
    if (!query.data) return;
    const id = latest?.id ?? null;
    const isFirstLoad = lastSeenId.current === undefined;
    const isNew = !isFirstLoad && id !== null && id !== lastSeenId.current;
    lastSeenId.current = id;
    if (!isNew || !latest) return;

    // Danh sách trong chuông và các trang đơn/dashboard đều cần dữ liệu mới
    dispatch(adminOpsService.util.invalidateTags(["AdminNotification", "AdminOrder"]));
    if (latest.type === "ORDER_CREATED") {
      // Toast mặc định của app chỉ 1s: báo đơn mới cần đủ lâu để nhân viên kịp đọc
      toast.success(latest.title, {
        description: latest.body ?? undefined,
        duration: 8000,
        closeButton: true,
      });
    }
  }, [query.data, latest, dispatch]);

  return {
    unread: query.data?.count ?? 0,
    refetch: query.refetch,
    pollingInterval,
  };
}
