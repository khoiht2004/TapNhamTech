import { skipToken } from "@reduxjs/toolkit/query/react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useCountdown } from "@/hooks/use-countdown";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getErrorMessage } from "@/services/base-query";
import { useReorderMutation } from "@/services/order.service";
import { useGetPaymentMethodsQuery, useGetTransferInfoQuery } from "@/services/payment.service";

/** Hỏi trạng thái thanh toán mỗi 4 giây khi đang chờ tiền về */
const POLL_MS = 4_000;

export function useTransfer() {
  const router = useRouter();
  const { orderId } = useParams<{ orderId: string }>();
  const { user } = useCurrentUser();

  const [isDone, setIsDone] = useState(false);
  const {
    data: info,
    isError,
    error,
    refetch,
  } = useGetTransferInfoQuery(user && orderId ? { userId: user.id, orderId } : skipToken, {
    refetchOnMountOrArgChange: true,
    // Khách thường chuyển sang app ngân hàng rồi quay lại: vẫn hỏi khi tab ẩn. Xong (đã trả / đã hủy) thì dừng
    pollingInterval: isDone ? 0 : POLL_MS,
  });
  const { data: methods } = useGetPaymentMethodsQuery();
  const isWaiting = info?.status === "PENDING" && info.orderStatus === "PENDING";
  if (info && !isWaiting && !isDone) setIsDone(true);

  const expiresAt = info?.expiresAt ? new Date(info.expiresAt).getTime() : 0;
  const countdown = useCountdown(() => expiresAt);

  const isPaid = info?.status === "PAID";
  // Đơn bị hủy (cron hết hạn / khách hủy) hoặc đồng hồ về 0 mà chưa thấy tiền
  const isExpired =
    !isPaid && (info?.orderStatus === "CANCELLED" || (isWaiting && countdown.isEnded));

  useEffect(() => {
    if (isPaid && orderId) router.replace(routes.paymentSuccess(orderId));
  }, [isPaid, orderId, router]);

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`Đã sao chép ${label}`);
    } catch {
      toast.error("Không sao chép được, vui lòng chọn và sao chép thủ công");
    }
  };

  const [reorderRequest, { isLoading: isReordering }] = useReorderMutation();
  const reorder = async () => {
    if (!orderId) return;
    try {
      const { skipped } = await reorderRequest(orderId).unwrap();
      if (skipped.length) toast.warning(`Không thêm được: ${skipped.join(", ")}`);
      router.push(routes.payment());
    } catch (err) {
      toast.error(getErrorMessage(err, "Không đặt lại được đơn hàng"));
    }
  };

  return {
    info,
    errorMessage: isError ? getErrorMessage(error, "Không tải được thông tin chuyển khoản") : null,
    countdown: countdown.label.replace(/^00 : /, ""),
    isPaid,
    isExpired,
    copy,
    reorder,
    isReordering,
    orderId,
    showSandbox: Boolean(methods?.sandbox) && isWaiting,
    refetch,
  };
}
