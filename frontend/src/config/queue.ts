import { BanIcon, CheckCircle2Icon, ClockIcon, Loader2Icon, XCircleIcon } from "lucide-react";
import type { StatusStyle } from "@/config/admin-status";
import type { JobStatus } from "@/types";

/** Tối đa số lần worker tự chạy 1 job (khớp MAX_ATTEMPTS ở backend) */
export const JOB_MAX_ATTEMPTS = 5;

export const JOB_STATUS: Record<JobStatus, StatusStyle> = {
  pending: {
    label: "Đang chờ",
    icon: ClockIcon,
    className: "bg-secondary-container text-on-secondary-container",
  },
  in_progress: { label: "Đang chạy", icon: Loader2Icon, className: "bg-primary/10 text-primary" },
  completed: {
    label: "Xong",
    icon: CheckCircle2Icon,
    className: "bg-success-container text-success",
  },
  failed: { label: "Lỗi", icon: XCircleIcon, className: "bg-destructive/10 text-destructive" },
  cancelled: {
    label: "Đã hủy",
    icon: BanIcon,
    className: "bg-surface-container text-on-surface-variant",
  },
};

/** Tên dễ hiểu cho từng loại job */
export const JOB_LABEL: Record<string, string> = {
  sendVerificationEmail: "Mail mã xác thực",
  sendPasswordChangeEmail: "Mail đổi mật khẩu",
  sendOrderStatusEmail: "Mail trạng thái đơn",
};

export const JOB_STATUS_FILTERS: { value: JobStatus | "all"; label: string }[] = [
  { value: "all", label: "Tất cả trạng thái" },
  ...(Object.keys(JOB_STATUS) as JobStatus[]).map((s) => ({
    value: s,
    label: JOB_STATUS[s].label,
  })),
];

export const toJobStatus = (v: string | null): JobStatus | "all" =>
  v && v in JOB_STATUS ? (v as JobStatus) : "all";
