import type { Prisma } from "@generated/prisma/client.js";
import { audit, diff } from "@src/modules/audit/audit.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { vnDayEnd, vnDayStart, vnMonthStart } from "@src/utils/vn-time.js";
import { toPagination } from "../admin.schema.js";
import type { ListAdminCouponsQuery, SaveCouponDto } from "./coupons.schema.js";

const couponSelect = {
  publicId: true,
  code: true,
  description: true,
  type: true,
  value: true,
  minOrderValue: true,
  maxDiscount: true,
  usageLimit: true,
  perUserLimit: true,
  usedCount: true,
  audience: true,
  startsAt: true,
  endsAt: true,
  isActive: true,
} satisfies Prisma.CouponSelect;

type CouponRow = Prisma.CouponGetPayload<{ select: typeof couponSelect }>;

function statusOf(c: CouponRow) {
  const now = new Date();
  if (!c.isActive) return "paused";
  if (c.endsAt < now) return "ended";
  if (c.startsAt > now) return "upcoming";
  return c.usageLimit !== null && c.usedCount >= c.usageLimit ? "used_up" : "running";
}

function toCoupon(coupon: CouponRow) {
  const { publicId, ...c } = coupon;
  return {
    id: publicId,
    ...c,
    value: Number(c.value),
    minOrderValue: Number(c.minOrderValue),
    maxDiscount: c.maxDiscount === null ? null : Number(c.maxDiscount),
    status: statusOf(coupon),
  };
}

const toData = ({ startDate, endDate, ...dto }: SaveCouponDto) => ({
  ...dto,
  description: dto.description || null,
  maxDiscount: dto.type === "PERCENT" ? dto.maxDiscount : null,
  startsAt: vnDayStart(startDate),
  endsAt: vnDayEnd(endDate),
});

class AdminCouponsService {
  async list({ search, status, page, limit }: ListAdminCouponsQuery) {
    const now = new Date();
    const byStatus: Record<ListAdminCouponsQuery["status"], Prisma.CouponWhereInput> = {
      all: {},
      paused: { isActive: false },
      ended: { isActive: true, endsAt: { lt: now } },
      upcoming: { isActive: true, startsAt: { gt: now } },
      running: { isActive: true, startsAt: { lte: now }, endsAt: { gte: now } },
    };
    const where: Prisma.CouponWhereInput = {
      ...byStatus[status],
      ...(search && { OR: [{ code: { contains: search } }, { description: { contains: search } }] }),
    };
    const [coupons, total, all, running, usedThisMonth, discounted] = await Promise.all([
      prisma.coupon.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: couponSelect,
      }),
      prisma.coupon.count({ where }),
      prisma.coupon.count(),
      prisma.coupon.count({ where: byStatus.running }),
      prisma.couponUsage.count({ where: { createdAt: { gte: vnMonthStart() } } }),
      prisma.order.aggregate({
        where: { couponCode: { not: null }, status: { notIn: ["CANCELLED", "RETURNED"] } },
        _sum: { discountAmount: true },
      }),
    ]);
    return {
      items: coupons.map(toCoupon),
      pagination: toPagination(page, limit, total),
      stats: { total: all, running, usedThisMonth, totalDiscount: Number(discounted._sum.discountAmount ?? 0) },
    };
  }

  async create(dto: SaveCouponDto) {
    await this.assertCodeFree(dto.code);
    const coupon = toCoupon(await prisma.coupon.create({ data: toData(dto), select: couponSelect }));
    await audit(prisma, { action: "coupon.created", entityType: "coupon", entityId: coupon.id, summary: `Tạo mã giảm giá ${coupon.code}` });
    return coupon;
  }

  async update(publicId: string, dto: SaveCouponDto) {
    const current = await prisma.coupon.findUnique({ where: { publicId }, select: couponSelect });
    if (!current) throw AppError.notFound(Messages.COUPON_NOT_FOUND);
    if (current.code !== dto.code) {
      if (current.usedCount > 0) throw AppError.badRequest(Messages.COUPON_CODE_LOCKED);
      await this.assertCodeFree(dto.code);
    }
    const before = toCoupon(current);
    const after = toCoupon(await prisma.coupon.update({ where: { publicId }, data: toData(dto), select: couponSelect }));
    const changes = diff(before, after, ["code", "description", "type", "value", "minOrderValue", "maxDiscount", "usageLimit", "perUserLimit", "audience", "startsAt", "endsAt", "isActive"] as (keyof typeof before)[]);
    if (changes) await audit(prisma, { action: "coupon.updated", entityType: "coupon", entityId: publicId, summary: `Sửa mã giảm giá ${after.code}`, changes });
    return after;
  }

  async setActive(publicId: string, isActive: boolean) {
    const { count } = await prisma.coupon.updateMany({ where: { publicId }, data: { isActive } });
    if (count === 0) throw AppError.notFound(Messages.COUPON_NOT_FOUND);
    const { code } = await prisma.coupon.findUniqueOrThrow({ where: { publicId }, select: { code: true } });
    await audit(prisma, {
      action: isActive ? "coupon.enabled" : "coupon.disabled",
      entityType: "coupon",
      entityId: publicId,
      summary: `${isActive ? "Bật" : "Tắt"} mã giảm giá ${code}`,
    });
  }

  private async assertCodeFree(code: string) {
    if ((await prisma.coupon.count({ where: { code } })) > 0) throw AppError.conflict(Messages.COUPON_CODE_EXISTS);
  }
}

export const adminCouponsService = new AdminCouponsService();
