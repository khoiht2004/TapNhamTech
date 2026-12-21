import {
  CheckCircle2Icon,
  ClipboardCheckIcon,
  ClockIcon,
  PackageIcon,
  RotateCcwIcon,
  TruckIcon,
  XCircleIcon,
  type LucideIcon,
} from "lucide-react";
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types";

type StatusStyle = {
  label: string;
  icon: LucideIcon;
  /** Nền + chữ của nhãn */
  className: string;
  /** Màu đậm cho chấm màu, thanh tỷ lệ */
  solid: string;
};

/** Mỗi bước 1 màu riêng: vàng → xanh dương → chàm → xanh ngọc → xanh lá; đỏ = hủy, xám = trả */
export const ORDER_STATUS: Record<OrderStatus, StatusStyle> = {
  PENDING: {
    label: "Chờ xác nhận",
    icon: ClockIcon,
    className: "bg-warning-container text-warning",
    solid: "bg-warning",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    icon: ClipboardCheckIcon,
    className: "bg-info-container text-info",
    solid: "bg-info",
  },
  PACKING: {
    label: "Đang đóng gói",
    icon: PackageIcon,
    className: "bg-packing-container text-packing",
    solid: "bg-packing",
  },
  SHIPPING: {
    label: "Đang giao",
    icon: TruckIcon,
    className: "bg-shipping-container text-shipping",
    solid: "bg-shipping",
  },
  DELIVERED: {
    label: "Hoàn thành",
    icon: CheckCircle2Icon,
    className: "bg-success-container text-success",
    solid: "bg-success",
  },
  CANCELLED: {
    label: "Đã hủy",
    icon: XCircleIcon,
    className: "bg-destructive/10 text-destructive",
    solid: "bg-destructive",
  },
  RETURNED: {
    label: "Đã trả hàng",
    icon: RotateCcwIcon,
    className: "bg-surface-high text-on-surface-variant",
    solid: "bg-outline",
  },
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

export const PAYMENT_STATUS_COLOR: Record<PaymentStatus, string> = {
  PENDING: "text-warning",
  PAID: "text-success",
  FAILED: "text-destructive",
  REFUNDED: "text-on-surface-variant",
};

/** Tên ngắn cho cột trong bảng */
export const PAYMENT_SHORT_LABEL: Record<PaymentMethod, string> = {
  COD: "COD",
  VNPAY: "VNPay",
  MOMO: "MoMo",
  BANK_TRANSFER: "Chuyển khoản",
};
