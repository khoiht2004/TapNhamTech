import type { Prisma } from "@generated/prisma/client.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { couponService } from "@src/modules/order/coupon.service.js";

type Coupon = Prisma.CouponGetPayload<object>;

const toCoupon = (c: Coupon) => ({
  id: c.publicId,
  code: c.code,
  description: c.description,
  type: c.type,
  value: Number(c.value),
  minOrderValue: Number(c.minOrderValue),
  maxDiscount: c.maxDiscount === null ? null : Number(c.maxDiscount),
  startsAt: c.startsAt,
  endsAt: c.endsAt,
});

/** Lý do mã không còn dùng được, null = còn dùng được (kể cả mã chưa tới ngày) */
function blockedReason(c: Coupon, isNewCustomer: boolean) {
  if (!c.isActive) return Messages.COUPON_PAUSED;
  if (c.endsAt < new Date()) return Messages.COUPON_EXPIRED;
  if (c.usageLimit !== null && c.usedCount >= c.usageLimit) return Messages.COUPON_USED_UP;
  if (c.audience === "NEW_CUSTOMER" && !isNewCustomer) return Messages.COUPON_NEW_CUSTOMER_ONLY;
  return null;
}

class CouponWalletService {
  /** Kho coupon của 1 user: mã đã lưu (dùng được / hết hiệu lực) và các lần đã dùng */
  async list(userId: number) {
    const [owned, usages, isNewCustomer] = await Promise.all([
      prisma.userCoupon.findMany({
        where: { userId },
        orderBy: { coupon: { endsAt: "asc" } },
        select: { coupon: { include: { _count: { select: { usages: { where: { userId } } } } } } },
      }),
      prisma.couponUsage.findMany({
        where: { userId },
        orderBy: { id: "desc" },
        select: {
          publicId: true,
          createdAt: true,
          coupon: true,
          order: { select: { code: true, discountAmount: true } },
        },
      }),
      couponService.isNewCustomer(prisma, userId),
    ]);

    const now = new Date();
    const usable = [];
    const unavailable = [];
    for (const { coupon } of owned) {
      const remainingUses = coupon.perUserLimit - coupon._count.usages;
      // Hết lượt thì chỉ nằm ở mục "Đã sử dụng"
      if (remainingUses <= 0) continue;
      const reason = blockedReason(coupon, isNewCustomer);
      if (reason) unavailable.push({ ...toCoupon(coupon), reason });
      else usable.push({ ...toCoupon(coupon), remainingUses, isUpcoming: coupon.startsAt > now });
    }

    return {
      usable,
      unavailable,
      used: usages.map(({ publicId, createdAt, coupon, order }) => ({
        ...toCoupon(coupon),
        usageId: publicId,
        usedAt: createdAt,
        orderCode: order.code,
        discountAmount: Number(order.discountAmount),
      })),
    };
  }

  async save(userId: number, code: string) {
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    // Mã đang tắt: báo như không tồn tại, tránh lộ mã nội bộ
    if (!coupon?.isActive) throw AppError.notFound(Messages.COUPON_INVALID);
    const reason = blockedReason(coupon, await couponService.isNewCustomer(prisma, userId));
    if (reason) throw AppError.conflict(reason);
    const used = await prisma.couponUsage.count({ where: { userId, couponId: coupon.id } });
    if (used >= coupon.perUserLimit) throw AppError.conflict(Messages.COUPON_USER_LIMIT);

    // skipDuplicates: bấm 2 lần liên tiếp cũng chỉ lưu 1 bản
    const { count } = await prisma.userCoupon.createMany({
      data: [{ userId, couponId: coupon.id }],
      skipDuplicates: true,
    });
    if (count === 0) throw AppError.conflict(Messages.COUPON_ALREADY_SAVED);
    return { code: coupon.code };
  }
}

export const couponWalletService = new CouponWalletService();
