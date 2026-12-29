/**
 * Map tên job → payload. Thêm job mới: khai báo ở đây trước,
 * TS sẽ bắt buộc registry + queue.push phải khớp.
 */
export type JobPayloadMap = {
  sendVerificationEmail: { email: string; code: string };
  sendPasswordChangeEmail: { email: string };
  /** publicId đơn; status = trạng thái lúc push (SHIPPING | DELIVERED) */
  sendOrderStatusEmail: { orderId: string; status: "SHIPPING" | "DELIVERED" };
};

export type JobType = keyof JobPayloadMap;

export const JobStatus = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
} as const;

export type JobStatusValue = (typeof JobStatus)[keyof typeof JobStatus];

/** Tự thử lại tối đa MAX_ATTEMPTS lần, chờ RETRY_DELAYS_MIN[n-1] phút sau lần lỗi thứ n */
export const MAX_ATTEMPTS = 5;
export const RETRY_DELAYS_MIN = [1, 5, 15, 30, 60] as const;
