import type { AccountType } from "./auth";
import type { Pagination } from "./catalog";

export type NotificationType =
  | "ORDER_CREATED"
  | "ORDER_CANCELLED_BY_CUSTOMER"
  | "LOW_STOCK"
  | "JOB_FAILED"
  | "PAYMENT_RECEIVED"
  | "REFUND_REQUESTED";

export type AdminNotification = {
  id: string;
  type: NotificationType;
  title: string;
  body: string | null;
  link: string | null;
  createdAt: string;
  isRead: boolean;
};

export type NotificationList = { items: AdminNotification[]; nextCursor: string | null };

export type UnreadSummary = {
  count: number;
  latest: Omit<AdminNotification, "isRead"> | null;
};

export type JobStatus = "pending" | "in_progress" | "completed" | "failed" | "cancelled";

export type QueueJob = {
  id: string;
  type: string;
  status: JobStatus;
  attempts: number;
  isPriority: boolean;
  /** Đã che trường nhạy cảm */
  payload: unknown;
  error: string | null;
  runAt: string;
  createdAt: string;
  updatedAt: string;
};

export type QueueList = { items: QueueJob[]; pagination: Pagination };
export type QueueStats = {
  pending: number;
  inProgress: number;
  completed: number;
  failed: number;
  cancelled: number;
  types: string[];
};
export type QueueListParams = {
  status?: JobStatus | "all";
  type?: string;
  page?: number;
  limit?: number;
};

export type AuditLog = {
  id: number;
  action: string;
  entityType: string;
  entityId: string | null;
  summary: string;
  changes: Record<string, [unknown, unknown]> | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
  user: { id: string; email: string; accountType: AccountType; name: string | null } | null;
};
export type AuditLogList = { items: AuditLog[]; pagination: Pagination };
export type AuditLogListParams = {
  search?: string;
  group?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};
