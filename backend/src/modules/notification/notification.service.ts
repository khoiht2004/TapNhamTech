import type { NotificationAudience, Prisma, Role } from "@generated/prisma/client.js";
import { LOW_STOCK_THRESHOLD } from "@src/constants/index.js";
import { prisma } from "@src/lib/prisma.js";
import { vnDayStart, vnToday } from "@src/utils/vn-time.js";

type Db = Prisma.TransactionClient | typeof prisma;

export const NotificationType = {
  ORDER_CREATED: "ORDER_CREATED",
  ORDER_CANCELLED_BY_CUSTOMER: "ORDER_CANCELLED_BY_CUSTOMER",
  LOW_STOCK: "LOW_STOCK",
  JOB_FAILED: "JOB_FAILED",
  PAYMENT_RECEIVED: "PAYMENT_RECEIVED",
  REFUND_REQUESTED: "REFUND_REQUESTED",
} as const;
export type NotificationTypeValue = (typeof NotificationType)[keyof typeof NotificationType];

export type NewNotification = {
  type: NotificationTypeValue;
  audience?: NotificationAudience;
  title: string;
  body?: string | null;
  link?: string | null;
  entityId?: string | null;
};

const PAGE_SIZE = 20;

/** Nhóm thông báo mà 1 role được thấy */
const audiencesOf = (role: Role): NotificationAudience[] => (role === "ADMIN" ? ["STAFF", "ADMIN"] : ["STAFF"]);

const orderLink = (orderPublicId: string) => `/admin/orders?order=${orderPublicId}`;

class NotificationService {
  /** Gọi trong transaction của thao tác chính: thao tác lỗi thì không có thông báo */
  create(db: Db, n: NewNotification) {
    return db.notification.create({
      data: {
        type: n.type,
        audience: n.audience ?? "STAFF",
        title: n.title.slice(0, 255),
        body: n.body?.slice(0, 500) ?? null,
        link: n.link ?? null,
        entityId: n.entityId ?? null,
      },
    });
  }

  orderCreated(db: Db, order: { publicId: string; code: string; itemCount: number; total: number }) {
    return this.create(db, {
      type: NotificationType.ORDER_CREATED,
      title: `Có đơn hàng mới #${order.code}`,
      body: `${order.itemCount} sản phẩm · ${order.total.toLocaleString("vi-VN")}đ`,
      link: orderLink(order.publicId),
      entityId: order.publicId,
    });
  }

  paymentReceived(db: Db, order: { publicId: string; code: string; amount: number }) {
    return this.create(db, {
      type: NotificationType.PAYMENT_RECEIVED,
      title: `Đã nhận chuyển khoản đơn #${order.code}`,
      body: `${order.amount.toLocaleString("vi-VN")}đ`,
      link: orderLink(order.publicId),
      entityId: order.publicId,
    });
  }

  /** Chỉ ADMIN xử lý hoàn tiền */
  refundRequested(db: Db, refund: { publicId: string; amount: number; reason: string }) {
    return this.create(db, {
      type: NotificationType.REFUND_REQUESTED,
      audience: "ADMIN",
      title: `Cần hoàn ${refund.amount.toLocaleString("vi-VN")}đ cho khách`,
      body: refund.reason,
      link: "/admin/refunds",
      entityId: refund.publicId,
    });
  }

  orderCancelledByCustomer(db: Db, order: { publicId: string; code: string; reason?: string | null }) {
    return this.create(db, {
      type: NotificationType.ORDER_CANCELLED_BY_CUSTOMER,
      title: `Khách đã hủy đơn #${order.code}`,
      body: order.reason ?? null,
      link: orderLink(order.publicId),
      entityId: order.publicId,
    });
  }

  /**
   * Phiên bản có tồn có thể bán ≤ ngưỡng → 1 thông báo/phiên bản/ngày (giờ VN).
   * Dùng chung LOW_STOCK_THRESHOLD với bộ lọc "Sắp hết" của admin.
   */
  async lowStock(db: Db, variantIds: number[]) {
    if (variantIds.length === 0) return;
    const variants = await db.productVariant.findMany({
      where: { id: { in: variantIds }, isActive: true, stock: { lte: LOW_STOCK_THRESHOLD } },
      select: {
        publicId: true,
        sku: true,
        name: true,
        stock: true,
        product: { select: { publicId: true, name: true } },
      },
    });
    if (variants.length === 0) return;

    const already = await db.notification.findMany({
      where: {
        type: NotificationType.LOW_STOCK,
        entityId: { in: variants.map((v) => v.publicId) },
        createdAt: { gte: vnDayStart(vnToday()) },
      },
      select: { entityId: true },
    });
    const done = new Set(already.map((a) => a.entityId));

    for (const v of variants) {
      if (done.has(v.publicId)) continue;
      await this.create(db, {
        type: NotificationType.LOW_STOCK,
        title: v.stock === 0 ? `Hết hàng: ${v.product.name}` : `Sắp hết hàng: ${v.product.name}`,
        body: `${v.name} (${v.sku}) còn ${v.stock} sản phẩm có thể bán`,
        link: `/admin/products/${v.product.publicId}`,
        entityId: v.publicId,
      });
    }
  }

  jobFailed(db: Db, job: { publicId: string; type: string; attempts: number; error: string }) {
    return this.create(db, {
      type: NotificationType.JOB_FAILED,
      audience: "ADMIN",
      title: `Job ${job.type} lỗi sau ${job.attempts} lần thử`,
      body: job.error,
      link: `/admin/queues?status=failed`,
      entityId: job.publicId,
    });
  }

  private visibleWhere(userId: number, role: Role, unreadOnly = false): Prisma.NotificationWhereInput {
    return {
      audience: { in: audiencesOf(role) },
      ...(unreadOnly && { reads: { none: { userId } } }),
    };
  }

  /** Số chưa đọc + thông báo chưa đọc mới nhất (frontend so id để biết có cái mới mà bật toast) */
  async unreadSummary(userId: number, role: Role) {
    const where = this.visibleWhere(userId, role, true);
    const [count, latest] = await Promise.all([
      prisma.notification.count({ where }),
      prisma.notification.findFirst({
        where,
        orderBy: { id: "desc" },
        select: { publicId: true, type: true, title: true, body: true, link: true, createdAt: true },
      }),
    ]);
    return { count, latest: latest && { ...latest, id: latest.publicId, publicId: undefined } };
  }

  /** Phân trang theo con trỏ (id giảm dần) */
  async list(userId: number, role: Role, cursor?: string) {
    const cursorRow = cursor
      ? await prisma.notification.findUnique({ where: { publicId: cursor }, select: { id: true } })
      : null;
    const rows = await prisma.notification.findMany({
      where: { ...this.visibleWhere(userId, role), ...(cursorRow && { id: { lt: cursorRow.id } }) },
      orderBy: { id: "desc" },
      take: PAGE_SIZE + 1,
      select: {
        publicId: true,
        type: true,
        title: true,
        body: true,
        link: true,
        createdAt: true,
        reads: { where: { userId }, select: { readAt: true } },
      },
    });
    const hasMore = rows.length > PAGE_SIZE;
    const items = rows.slice(0, PAGE_SIZE).map(({ publicId, reads, ...n }) => ({
      id: publicId,
      ...n,
      isRead: reads.length > 0,
    }));
    return { items, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
  }

  async markRead(userId: number, role: Role, publicId: string) {
    const n = await prisma.notification.findFirst({
      where: { publicId, audience: { in: audiencesOf(role) } },
      select: { id: true },
    });
    if (!n) return;
    await prisma.notificationRead.createMany({ data: [{ notificationId: n.id, userId }], skipDuplicates: true });
  }

  async markAllRead(userId: number, role: Role) {
    const unread = await prisma.notification.findMany({
      where: this.visibleWhere(userId, role, true),
      select: { id: true },
    });
    if (unread.length === 0) return;
    await prisma.notificationRead.createMany({
      data: unread.map((n) => ({ notificationId: n.id, userId })),
      skipDuplicates: true,
    });
  }
}

export const notificationService = new NotificationService();
