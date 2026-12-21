export type CouponType = "PERCENT" | "FIXED";

export type Coupon = {
  id: string;
  code: string;
  description: string | null;
  type: CouponType;
  value: number;
  minOrderValue: number;
  maxDiscount: number | null;
  /** ISO */
  startsAt: string;
  endsAt: string;
};

export type UsableCoupon = Coupon & {
  remainingUses: number;
  /** Đã lưu nhưng chưa tới ngày dùng */
  isUpcoming: boolean;
};

export type UnavailableCoupon = Coupon & { reason: string };

export type UsedCoupon = Coupon & {
  usageId: string;
  usedAt: string;
  orderCode: string;
  discountAmount: number;
};

/** GET /coupons/mine */
export type CouponWallet = {
  usable: UsableCoupon[];
  used: UsedCoupon[];
  unavailable: UnavailableCoupon[];
};
