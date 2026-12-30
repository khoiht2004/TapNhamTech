import type { DeliveryMethod, OrderStatus, Prisma } from "@generated/prisma/client.js";
import { queueService } from "@src/jobs/queue.service.js";
import { audit } from "@src/modules/audit/audit.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { orderSelect, toOrder } from "@src/modules/order/order.service.js";
import { releaseOrder } from "@src/modules/order/release-order.js";
import { orderLines, shipFromStore } from "@src/modules/order/store-reservation.js";
import { vnDayStart, vnMonthStart, vnToday, vnYearStart } from "@src/utils/vn-time.js";
import { toPagination } from "../admin.schema.js";
import type { AuthUser } from "@src/types/auth.js";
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
  payments: {
    ...orderSelect.payments,
    select: { ...orderSelect.payments.select, paymentCode: true, paidAt: true },
  },
  user: { select: { email: true } },
  pickupStore: { select: { publicId: true, name: true } },
  fulfilledStore: { select: { publicId: true, name: true } },
  reservedStore: { select: { publicId: true, name: true } },
  refundRequests: {
    orderBy: { id: "asc" },
    select: { publicId: true, amount: true, reason: true, status: true, note: true, processedAt: true },
  },
} satisfies Prisma.OrderSelect;

const toAdminOrder = ({
  user,
  pickupStore,
  fulfilledStore,
  reservedStore,
  refundRequests,
  ...order
}: Prisma.OrderGetPayload<{ select: typeof adminOrderSelect }>) => ({
  ...toOrder(order),
  /** Chi nhánh đang giữ hàng cho đơn chờ xác nhận */
  reservedStore: reservedStore && { id: reservedStore.publicId, name: reservedStore.name },
  refunds: refundRequests.map(({ publicId, amount, ...r }) => ({ id: publicId, amount: Number(amount), ...r })),
  customerEmail: user.email,
  pickupStore: pickupStore && { id: pickupStore.publicId, name: pickupStore.name },
  fulfilledStore: fulfilledStore && { id: fulfilledStore.publicId, name: fulfilledStore.name },
  nextStatuses: nextStatuses(order.status, order.deliveryMethod),
});

/**
 * Nhân sự không có order.all_stores chỉ thấy đơn dính tới chi nhánh mình
 * (nhận tại / xuất từ / đang giữ hàng), cộng đơn giao tận nhà chưa giữ hàng ở đâu (ai cũng nhận xử lý được)
 */
const orderScope = (actor: AuthUser): Prisma.OrderWhereInput => {
  if (actor.permissions.includes("order.all_stores")) return {};
  const ids = actor.stores.map((s) => s.id);
  return {
    OR: [
      { pickupStoreId: { in: ids } },
      { fulfilledStoreId: { in: ids } },
      { reservedStoreId: { in: ids } },
      { deliveryMethod: "HOME", status: "PENDING", reservedStoreId: null },
    ],
  };
};

class AdminOrdersService {
  async list(actor: AuthUser, { status, search, page, limit }: ListAdminOrdersQuery) {
    const keyword = search?.replace(/^#/, "");
    const where: Prisma.OrderWhereInput = {
      AND: [orderScope(actor)],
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

  async stats(actor: AuthUser, period: OrderStatsPeriod) {
    const groups = await prisma.order.groupBy({
      by: ["status"],
      where: { ...orderScope(actor), createdAt: { gte: PERIOD_START[period]() } },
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

  async detail(actor: AuthUser, publicId: string) {
    const order = await prisma.order.findFirst({
      where: { publicId, ...orderScope(actor) },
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
      order.status === "PENDING"
        ? await this.getFulfillmentStores(order.items, order.reservedStore?.publicId ?? null, actor)
        : undefined;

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
    reservedStoreId: string | null,
    actor: AuthUser,
  ) {
    const variantIds = items.flatMap((i) => (i.variantId ? [i.variantId] : []));
    // Không xử lý được đơn mọi chi nhánh thì chỉ được chọn xuất từ chi nhánh mình
    const own = actor.permissions.includes("order.all_stores") ? {} : { id: { in: actor.stores.map((s) => s.id) } };
    const [stores, inventories] = await Promise.all([
      prisma.store.findMany({ where: { isActive: true, ...own }, orderBy: { id: "asc" }, select: { id: true, publicId: true, name: true } }),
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
        // Chi nhánh đang giữ hàng: phần giữ cho chính đơn này cũng tính là sẵn có
        const available =
          (inventories.find((inv) => inv.storeId === store.id && inv.variantId === item.variantId)?.stock ?? 0) +
          (store.publicId === reservedStoreId ? item.quantity : 0);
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

  async updateStatus(actor: AuthUser, publicId: string, { status, reason, storeId }: UpdateOrderStatusDto) {
    const adminId = actor.id;
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { publicId, ...orderScope(actor) },
        select: {
          id: true,
          code: true,
          status: true,
          deliveryMethod: true,
          reservedStoreId: true,
          reservedStore: { select: { publicId: true } },
          items: { select: { variantId: true, productName: true, variantName: true, quantity: true } },
          payments: { orderBy: { id: "desc" }, take: 1, select: { method: true, status: true } },
        },
      });
      if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);
      const payment = order.payments[0];
      // Chuyển khoản chưa nhận tiền thì chưa xác nhận đơn (tránh xuất kho rồi khách không trả)
      if (status === "CONFIRMED" && payment?.method === "BANK_TRANSFER" && payment.status !== "PAID") {
        throw AppError.conflict("Đơn chuyển khoản chưa nhận được tiền, chưa thể xác nhận");
      }
      if (!nextStatuses(order.status, order.deliveryMethod).includes(status)) {
        throw AppError.conflict(Messages.ORDER_STATUS_INVALID);
      }

      let confirmedStore: { id: number; name: string } | null = null;
      if (status === "CONFIRMED") {
        // Không chọn thì xuất từ chi nhánh đang giữ hàng
        const targetId = storeId ?? order.reservedStore?.publicId;
        const store = targetId
          ? await tx.store.findFirst({
              where: { publicId: targetId, ...(targetId !== order.reservedStore?.publicId && { isActive: true }) },
              select: { id: true, name: true },
            })
          : null;
        if (!store) throw AppError.badRequest(Messages.STORE_INVALID);
        if (!actor.permissions.includes("order.all_stores") && !actor.stores.some((s) => s.id === store.id)) {
          throw AppError.forbidden("Bạn chỉ được xuất kho từ chi nhánh của mình");
        }
        confirmedStore = store;
      }

      // Trạng thái cũ nằm trong điều kiện UPDATE: 2 nhân viên bấm cùng lúc thì chỉ 1 người thành công
      const isClosing = status === "CANCELLED" || status === "RETURNED";
      const { count } = await tx.order.updateMany({
        where: { id: order.id, status: order.status },
        data: {
          status,
          ...(confirmedStore && { fulfilledStoreId: confirmedStore.id, reservedStoreId: null }),
          ...(isClosing && { cancelReason: reason }),
        },
      });
      if (count === 0) throw AppError.conflict(Messages.ORDER_STATUS_INVALID);

      if (confirmedStore) {
        await shipFromStore(tx, {
          orderId: order.id,
          reservedStoreId: order.reservedStoreId,
          store: confirmedStore,
          lines: orderLines(order.items),
          userId: adminId,
        });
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
    return this.detail(actor, publicId);
  }
}

export const adminOrdersService = new AdminOrdersService();
