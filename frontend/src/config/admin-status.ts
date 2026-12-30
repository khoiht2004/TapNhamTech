import {
  BanIcon,
  CheckCircle2Icon,
  ClockIcon,
  EyeOffIcon,
  PauseCircleIcon,
  PencilLineIcon,
  TimerOffIcon,
  type LucideIcon,
} from "lucide-react";
import type {
  CouponAudience,
  CouponStatus,
  FlashSaleStatus,
  ProductStatus,
  AccountType,
  StockReason,
} from "@/types";

export type StatusStyle = { label: string; icon: LucideIcon; className: string };

const GREEN = "bg-success-container text-success";
const AMBER = "bg-secondary-container text-on-secondary-container";
const GREY = "bg-surface-container text-on-surface-variant";
const RED = "bg-destructive/10 text-destructive";

export const PRODUCT_STATUS: Record<ProductStatus, StatusStyle> = {
  ACTIVE: { label: "Đang bán", icon: CheckCircle2Icon, className: GREEN },
  DRAFT: { label: "Bản nháp", icon: PencilLineIcon, className: AMBER },
  HIDDEN: { label: "Đang ẩn", icon: EyeOffIcon, className: GREY },
};

const PROMOTION_STATUS = {
  running: { label: "Đang chạy", icon: CheckCircle2Icon, className: GREEN },
  upcoming: { label: "Sắp diễn ra", icon: ClockIcon, className: AMBER },
  ended: { label: "Đã kết thúc", icon: TimerOffIcon, className: GREY },
  paused: { label: "Tạm dừng", icon: PauseCircleIcon, className: GREY },
} satisfies Record<FlashSaleStatus, StatusStyle>;

export const FLASH_SALE_STATUS: Record<FlashSaleStatus, StatusStyle> = PROMOTION_STATUS;

export const COUPON_STATUS: Record<CouponStatus, StatusStyle> = {
  ...PROMOTION_STATUS,
  used_up: { label: "Hết lượt", icon: BanIcon, className: RED },
};

export const COUPON_AUDIENCE_LABEL: Record<CouponAudience, string> = {
  ALL: "Tất cả khách hàng",
  NEW_CUSTOMER: "Khách mới",
};

export const ACTIVE_STATUS = {
  on: { label: "Đang hoạt động", icon: CheckCircle2Icon, className: GREEN },
  off: { label: "Đã khóa", icon: BanIcon, className: RED },
} satisfies Record<string, StatusStyle>;

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  ADMIN: "Quản trị viên",
  STAFF: "Nhân viên",
  USER: "Khách hàng",
};

/** Khoảng ngày chọn được cho khuyến mãi: gồm cả ngày tương lai */
export const PROMOTION_DATE_RANGE = { minDate: "2025-01-01", maxDate: "2035-12-31" };

/** Lý do thay đổi trong lịch sử kho */
export const STOCK_REASON: Record<StockReason, string> = {
  INITIAL: "Tồn ban đầu",
  ORDER: "Khách đặt hàng",
  ORDER_CONFIRMED: "Xuất kho chi nhánh",
  ORDER_RELEASE: "Hủy/hoàn đơn",
  ADMIN_ADJUST: "Điều chỉnh tay",
};
