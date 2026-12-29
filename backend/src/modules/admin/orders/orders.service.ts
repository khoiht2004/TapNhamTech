import type { DeliveryMethod, OrderStatus, Prisma } from "@generated/prisma/client.js";
import { queueService } from "@src/jobs/queue.service.js";
import { audit } from "@src/modules/audit/audit.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";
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

const adminOrderSelect = {
  ...orderSelect,
  user: { select: { email: true } },
  pickupStore: { select: { publicId: true, name: true } },
  fulfilledStore: { select: { publicId: true, name: true } },
} satisfies Prisma.OrderSelect;

const toAdminOrder = ({ user, pickupStore, fulfilledStore, ...order }: Prisma.OrderGetPayload<{ select: typeof adminOrderSelect }>) => ({
  ...toOrder(order),
  customerEmail: user.email,
  pickupStore: pickupStore && { id: pickupStore.publicId, name: pickupStore.name },
  fulfilledStore: fulfilledStore && { id: fulfilledStore.publicId, name: fulfilledStore.name },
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
        items: {
          orderBy: { id: "asc" },
          select: {
            ...orderSelect.items.select,
            sku: true,
            variantId: true,
          },
        },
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

    // Nếu đơn đang PENDING, trả thêm danh sách chi nhánh + trạng thái đủ/thiếu hàng cho từng món
    const fulfillmentStores =
      order.status === "PENDING" ? await this.getFulfillmentStores(order.items) : undefined;

    const { statusHistory, items, ...rest } = order;
    return {
      ...toAdminOrder({
        ...rest,
        items: items.map(({ variantId: _variantId, sku: _sku, ...i }) => i),
      }),
      ...(fulfillmentStores && { fulfillmentStores }),
      history: statusHistory.map(({ publicId: id, toStatus, changedBy, ...h }) => ({
        id,
        status: toStatus,
        ...h,
        changedBy: changedBy && (changedBy.profile?.fullName ?? changedBy.email),
      })),
    };
  }

  private async getFulfillmentStores(
    items: { productName: string; variantName: string; sku: string; variantId: number | null; quantity: number }[],
  ) {
    const variantIds = items.flatMap((i) => (i.variantId ? [i.variantId] : []));
    const [stores, inventories] = await Promise.all([
      prisma.store.findMany({ where: { isActive: true }, orderBy: { id: "asc" }, select: { id: true, publicId: true, name: true } }),
      variantIds.length
        ? prisma.storeInventory.findMany({
            where: { variantId: { in: variantIds } },
            select: { storeId: true, variantId: true, stock: true },
          })
        : [],
    ]);

    return stores.map((store) => {
      const storeItems = items.flatMap((item) => {
        if (!item.variantId) return [];
        const available =
          inventories.find((inv) => inv.storeId === store.id && inv.variantId === item.variantId)?.stock ?? 0;
        return [
          {
            productName: item.productName,
            variantName: item.variantName,
            sku: item.sku,
            required: item.quantity,
            available,
          },
        ];
      });
      const missingItems = storeItems.filter((i) => i.available < i.required);
      return {
        id: store.publicId,
        name: store.name,
        canFulfill: missingItems.length === 0,
        items: storeItems,
        missingItems,
      };
    });
  }

  async updateStatus(adminId: number, publicId: string, { status, reason, storeId }: UpdateOrderStatusDto) {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({
        where: { publicId },
        select: {
          id: true,
          code: true,
          status: true,
          deliveryMethod: true,
          items: { select: { variantId: true, productName: true, variantName: true, quantity: true } },
        },
      });
      if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
      if (!nextStatuses(order.status, order.deliveryMethod).includes(status)) {
        throw AppError.conflict(Messages.ORDER_STATUS_INVALID);
      }

      let confirmedStore: { id: number; name: string } | null = null;
      if (status === "CONFIRMED") {
        const store = storeId
          ? await tx.store.findFirst({ where: { publicId: storeId, isActive: true }, select: { id: true, name: true } })
          : null;
        if (!store) throw AppError.badRequest(Messages.STORE_INVALID);
        confirmedStore = store;
      }

      // Trạng thái cũ nằm trong điều kiện UPDATE: 2 nhân viên bấm cùng lúc thì chỉ 1 người thành công
      const isClosing = status === "CANCELLED" || status === "RETURNED";
      const { count } = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: {
          status,
          ...(confirmedStore && { fulfilledStoreId: confirmedStore.id }),
          ...(isClosing && { cancelReason: reason }),
        },
      });
      if (count === 0) throw AppError.conflict(Messages.ORDER_STATUS_INVALID);

      if (confirmedStore) {
        // Sắp theo variantId để khóa dòng đồng nhất, tránh deadlock khi xác nhận nhiều đơn song song
        for (const item of [...order.items].sort((a, b) => (a.variantId ?? 0) - (b.variantId ?? 0))) {
          if (item.variantId === null) continue;
          const { count: invCount } = await tx.storeInventory.updateMany({
            where: { storeId: confirmedStore.id, variantId: item.variantId, stock: { gte: item.quantity } },
            data: { stock: { decrement: item.quantity } },
          });
          if (invCount === 0) {
            throw AppError.conflict(
              `Chi nhánh "${confirmedStore.name}" không đủ tồn kho cho "${item.productName} (${item.variantName})"`,
            );
          }
          await recordStock(tx, {
            variantId: item.variantId,
            storeId: confirmedStore.id,
            change: -item.quantity,
            reason: "ORDER_CONFIRMED",
            orderId: order.id,
            userId: adminId,
            note: `Xuất kho từ ${confirmedStore.name}`,
          });
        }
      }

      if (isClosing) await releaseOrder(tx, order.id, adminId);
      if (status === "DELIVERED") {
        // COD: khách nhận hàng là đã trả tiền
        await tx.payment.updateMany({
          where: { orderId: order.id, method: "COD", status: "PENDING" },
          data: { status: "PAID", paidAt: new Date() },
        });
      }
      const note = confirmedStore
        ? `${STATUS_NOTE[status]} (xuất từ ${confirmedStore.name})`
        : reason
          ? `${STATUS_NOTE[status]}: ${reason}`
          : STATUS_NOTE[status];
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: status,
          note,
          changedById: adminId,
        },
      });

      await audit(tx, {
        actorId: adminId,
        action: "order.status_changed",
        entityType: "order",
        entityId: publicId,
        summary: `Đơn #${order.code}: ${note}`,
        changes: {
          status: [order.status, status],
          ...(confirmedStore && { fulfilledStore: [null, confirmedStore.name] }),
          ...(reason && { reason: [null, reason] }),
        },
      });

      // Job tạo cùng transaction: đổi trạng thái lỗi thì không gửi mail
      if (status === "SHIPPING" || status === "DELIVERED") {
        await queueService.push("sendOrderStatusEmail", { orderId: publicId, status }, 0, tx);
      }
    });
    return this.detail(publicId);
  }
}

export const adminOrdersService = new AdminOrdersService();
