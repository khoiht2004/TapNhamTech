import {
  CheckCircle2Icon,
  ClockIcon,
  PackageIcon,
  RotateCcwIcon,
  TruckIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types";

export const ORDER_STATUS: Record<OrderStatus, { label: string; icon: LucideIcon; className: string }> = {
  PENDING: { label: "Chờ xác nhận", icon: ClockIcon, className: "bg-warning-container text-warning" },
  CONFIRMED: { label: "Đã xác nhận", icon: CheckCircle2Icon, className: "bg-surface-variant text-primary" },
  PACKING: { label: "Đang đóng gói", icon: PackageIcon, className: "bg-surface-variant text-primary" },
  SHIPPING: { label: "Đang giao", icon: TruckIcon, className: "bg-secondary-container text-on-secondary-container" },
  DELIVERED: { label: "Hoàn thành", icon: CheckCircle2Icon, className: "bg-success-container text-success" },
  CANCELLED: { label: "Đã hủy", icon: XCircleIcon, className: "bg-destructive/10 text-destructive" },
  RETURNED: { label: "Đã trả hàng", icon: RotateCcwIcon, className: "bg-destructive/10 text-destructive" },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  COD: "Tiền mặt khi nhận hàng (COD)",
  VNPAY: "VNPay",
  MOMO: "Ví MoMo",
  BANK_TRANSFER: "Chuyển khoản",
};

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  PENDING: "Chưa thanh toán",
  PAID: "Đã thanh toán",
  FAILED: "Không thành công",
  REFUNDED: "Đã hoàn tiền",
};
