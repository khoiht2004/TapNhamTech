/**
 * Map tên job → payload. Thêm job mới: khai báo ở đây trước,
 * TS sẽ bắt buộc registry + queue.push phải khớp.
 */
export type JobPayloadMap = {
  sendVerificationEmail: { email: string; code: string };
  sendPasswordChangeEmail: { email: string };
};

export type JobType = keyof JobPayloadMap;

export const JobStatus = {
  PENDING: "pending",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type JobStatusValue = (typeof JobStatus)[keyof typeof JobStatus];
