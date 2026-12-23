import type { DeliveryMethod, OrderStatus, Prisma } from "@generated/prisma/client.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { orderSelect, toOrder } from "@src/modules/order/order.service.js";
import { releaseOrder } from "@src/modules/order/release-order.js";
import { vnDayStart, vnMonthStart, vnToday, vnYearStart } from "@src/utils/vn-time.js";
import { toPagination } from "../admin.schema.js";
import type { ListAdminOrdersQuery, OrderStatsPeriod, UpdateOrderStatusDto } from "./orders.schema.js";

const PERIOD_START: Record<OrderStatsPeriod, () => Date> = {
  day: () => vnDayStart(vnToday()),
  month: () => vnMonthStart(),
  year: vnYearStart,
};

const STATUS_NOTE: Record<OrderStatus, string> = {
  PENDING: "Khách đặt hàng thành công",
  CONFIRMED: "Cửa hàng đã xác nhận đơn",
  PACKING: "Đang đóng gói sản phẩm",
  SHIPPING: "Đã bàn giao cho đơn vị vận chuyển",
  DELIVERED: "Khách đã nhận hàng",
  CANCELLED: "Cửa hàng hủy đơn",
  RETURNED: "Hàng đã hoàn về kho",
};

/** Các bước tiếp theo được phép. Khách tự đến lấy thì không có bước giao hàng */
export function nextStatuses(status: OrderStatus, deliveryMethod: DeliveryMethod): OrderStatus[] {
  switch (status) {
    case "PENDING":
      return ["CONFIRMED", "CANCELLED"];
    case "CONFIRMED":
      return ["PACKING", "CANCELLED"];
    case "PACKING":
      return [deliveryMethod === "STORE" ? "DELIVERED" : "SHIPPING", "CANCELLED"];
    case "SHIPPING":
      return ["DELIVERED", "RETURNED"];
    case "DELIVERED":
      return ["RETURNED"];
    default:
      return [];
  }
}

const adminOrderSelect = { ...orderSelect, user: { select: { email: true } } } satisfies Prisma.OrderSelect;

const toAdminOrder = ({ user, ...order }: Prisma.OrderGetPayload<{ select: typeof adminOrderSelect }>) => ({
  ...toOrder(order),
  customerEmail: user.email,
  nextStatuses: nextStatuses(order.status, order.deliveryMethod),
});

class AdminOrdersService {
  async list({ status, search, page, limit }: ListAdminOrdersQuery) {
    const keyword = search?.replace(/^#/, "");
    const where: Prisma.OrderWhereInput = {
      ...(status !== "all" && { status }),
      ...(keyword && {
        OR: [
          { code: { contains: keyword } },
          { recipientName: { contains: keyword } },
          { phone: { contains: keyword } },
          { user: { email: { contains: keyword } } },
        ],
      }),
    };
    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: adminOrderSelect,
      }),
      prisma.order.count({ where }),
    ]);
    return { items: orders.map(toAdminOrder), pagination: toPagination(page, limit, total) };
  }

  async stats(period: OrderStatsPeriod) {
    const groups = await prisma.order.groupBy({
      by: ["status"],
      where: { createdAt: { gte: PERIOD_START[period]() } },
      _count: true,
      _sum: { total: true },
    });
    const of = (...statuses: OrderStatus[]) => groups.filter((g) => statuses.includes(g.status));
    const count = (...statuses: OrderStatus[]) => of(...statuses).reduce((sum, g) => sum + g._count, 0);

    const revenue = of("PENDING", "CONFIRMED", "PACKING", "SHIPPING", "DELIVERED");
    return {
      total: groups.reduce((sum, g) => sum + g._count, 0),
      pending: count("PENDING"),
      processing: count("CONFIRMED", "PACKING"),
      shipping: count("SHIPPING"),
      delivered: count("DELIVERED"),
      cancelled: count("CANCELLED", "RETURNED"),
      revenue: revenue.reduce((sum, g) => sum + Number(g._sum.total ?? 0), 0),
    };
  }

  async detail(publicId: string) {
    const order = await prisma.order.findUnique({
      where: { publicId },
      select: {
        ...adminOrderSelect,
        statusHistory: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: {
            publicId: true,
            toStatus: true,
            note: true,
            createdAt: true,
            changedBy: { select: { email: true, profile: { select: { fullName: true } } } },
          },
        },
      },
    });
    if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

    const { statusHistory, ...rest } = order;
    return {
      ...toAdminOrder(rest),
      history: statusHistory.map(({ publicId: id, toStatus, changedBy, ...h }) => ({
        id,
        status: toStatus,
        ...h,
        changedBy: changedBy && (changedBy.profile?.fullName ?? changedBy.email),
      })),
    };
  }

  async updateStatus(adminId: number, publicId: string, { status, reason }: UpdateOrderStatusDto) {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { publicId },
        select: { id: true, status: true, deliveryMethod: true },
      });
      if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
      if (!nextStatuses(order.status, order.deliveryMethod).includes(status)) {
        throw AppError.conflict(Messages.ORDER_STATUS_INVALID);
      }

      // Trạng thái cũ nằm trong điều kiện UPDATE: 2 nhân viên bấm cùng lúc thì chỉ 1 người thành công
      const isClosing = status === "CANCELLED" || status === "RETURNED";
      const { count } = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: { status, ...(isClosing && { cancelReason: reason }) },
      });
      if (count === 0) throw AppError.conflict(Messages.ORDER_STATUS_INVALID);

      if (isClosing) await releaseOrder(tx, order.id, adminId);
      if (status === "DELIVERED") {
        // COD: khách nhận hàng là đã trả tiền
        await tx.payment.updateMany({
          where: { orderId: order.id, method: "COD", status: "PENDING" },
          data: { status: "PAID", paidAt: new Date() },
        });
      }
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: status,
          note: reason ? `${STATUS_NOTE[status]}: ${reason}` : STATUS_NOTE[status],
          changedById: adminId,
        },
      });
    });
    return this.detail(publicId);
  }
}

export const adminOrdersService = new AdminOrdersService();
