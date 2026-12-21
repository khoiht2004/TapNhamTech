import type { Prisma } from "@generated/prisma/client.js";
import { Messages } from "@src/constants/index.js";
import { prisma } from "@src/lib/prisma.js";

type Coupon = Prisma.CouponGetPayload<object>;
type CouponResult = { coupon: Coupon; discount: number; error: null } | { coupon: null; discount: 0; error: string };

const fail = (error: string): CouponResult => ({ coupon: null, discount: 0, error });
const money = new Intl.NumberFormat("vi-VN");

class CouponService {
  /** Mã còn hiệu lực và user còn lượt, để gợi ý ở trang thanh toán */
  async listAvailable(userId: number) {
    const now = new Date();
    const coupons = await prisma.coupon.findMany({
      where: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
      orderBy: { minOrderValue: "asc" },
      include: { _count: { select: { usages: { where: { userId } } } } },
    });
    const isNew = await this.isNewCustomer(prisma, userId);
    return coupons
      .filter((c) => c.audience === "ALL" || isNew)
      .filter((c) => (c.usageLimit === null || c.usedCount < c.usageLimit) && c._count.usages < c.perUserLimit)
      .map((c) => ({ code: c.code, description: c.description, minOrderValue: Number(c.minOrderValue) }));
  }

  async evaluate(db: Prisma.TransactionClient, code: string, userId: number, subtotal: number): Promise<CouponResult> {
    const coupon = await db.coupon.findUnique({ where: { code } });
    const now = new Date();
    if (!coupon || !coupon.isActive) return fail(Messages.COUPON_INVALID);
    if (coupon.startsAt > now) return fail(Messages.COUPON_NOT_STARTED);
    if (coupon.endsAt < now) return fail(Messages.COUPON_EXPIRED);
    if (coupon.audience === "NEW_CUSTOMER" && !(await this.isNewCustomer(db, userId))) {
      return fail(Messages.COUPON_NEW_CUSTOMER_ONLY);
    }
    if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) return fail(Messages.COUPON_USED_UP);
    if (subtotal < Number(coupon.minOrderValue)) {
      return fail(`Mã này áp dụng cho đơn từ ${money.format(Number(coupon.minOrderValue))}₫`);
    }
    const used = await db.couponUsage.count({ where: { couponId: coupon.id, userId } });
    if (used >= coupon.perUserLimit) return fail(Messages.COUPON_USER_LIMIT);

    const raw =
      coupon.type === "PERCENT"
        ? Math.min(Math.floor((subtotal * Number(coupon.value)) / 100), Number(coupon.maxDiscount ?? Infinity))
        : Number(coupon.value);
    return { coupon, discount: Math.min(raw, subtotal), error: null };
  }

  /** Khách mới = chưa có đơn nào, đơn đã hủy không tính */
  async isNewCustomer(db: Prisma.TransactionClient, userId: number) {
    return (await db.order.count({ where: { userId, status: { not: "CANCELLED" } } })) === 0;
  }
}

export const couponService = new CouponService();
