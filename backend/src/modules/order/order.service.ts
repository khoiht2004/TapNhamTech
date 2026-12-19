import { randomInt } from "node:crypto";
import type { OrderStatus, Prisma } from "@generated/prisma/client.js";
import { FREE_SHIPPING_FROM, Messages, SHIPPING_FEE, STORES } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { cartService } from "@src/modules/cart/cart.service.js";
import { lineVariantSelect, toLine } from "@src/modules/cart/purchase-line.js";
import { couponService } from "./coupon.service.js";
import type { CreateOrderDto, ListOrdersQuery, PreviewOrderDto } from "./order.schema.js";

type Db = Prisma.TransactionClient;

const STATUS_GROUPS = {
  pending: ["PENDING"],
  processing: ["CONFIRMED", "PACKING"],
  shipping: ["SHIPPING"],
  completed: ["DELIVERED"],
  cancelled: ["CANCELLED", "RETURNED"],
} satisfies Record<Exclude<ListOrdersQuery["status"], "all">, OrderStatus[]>;

const orderSelect = {
  publicId: true,
  code: true,
  status: true,
  subtotal: true,
  discountAmount: true,
  shippingFee: true,
  total: true,
  note: true,
  cancelReason: true,
  couponCode: true,
  deliveryMethod: true,
  storeName: true,
  recipientName: true,
  phone: true,
  province: true,
  district: true,
  ward: true,
  street: true,
  createdAt: true,
  items: {
    orderBy: { id: "asc" },
    select: {
      publicId: true,
      productName: true,
      variantName: true,
      imageUrl: true,
      unitPrice: true,
      quantity: true,
      variant: { select: { product: { select: { slug: true, status: true } } } },
    },
  },
  payments: { orderBy: { id: "desc" }, take: 1, select: { method: true, status: true } },
} satisfies Prisma.OrderSelect;

function toOrder(order: Prisma.OrderGetPayload<{ select: typeof orderSelect }>) {
  const { publicId, items, payments, subtotal, discountAmount, shippingFee, total, ...rest } = order;
  return {
    id: publicId,
    ...rest,
    subtotal: Number(subtotal),
    discountAmount: Number(discountAmount),
    shippingFee: Number(shippingFee),
    total: Number(total),
    payment: payments[0] ?? null,
    items: items.map(({ publicId: id, unitPrice, variant, ...item }) => ({
      id,
      ...item,
      unitPrice: Number(unitPrice),
      /** null = sản phẩm đã ngừng bán, không dẫn link được */
      slug: variant?.product.status === "ACTIVE" ? variant.product.slug : null,
    })),
  };
}

class OrderService {
  async preview(userId: number, dto: PreviewOrderDto) {
    const { lines, subtotal, shippingFee, discount, coupon, couponError, total } = await this.quote(prisma, userId, dto);
    return {
      items: lines.map(({ cartItemId, variant, quantity }) => ({ cartItemId, ...toLine(variant, quantity) })),
      subtotal,
      shippingFee,
      discountAmount: discount,
      total,
      coupon: coupon && { code: coupon.code, description: coupon.description },
      couponError,
    };
  }

  async create(userId: number, dto: CreateOrderDto) {
    return prisma.$transaction(
      async (tx) => {
        // Xếp hàng các lượt đặt của cùng 1 user: bấm đúp không tạo 2 đơn từ 1 giỏ,
        // không dùng quá lượt của 1 mã
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${userId} FOR UPDATE`;

        const quote = await this.quote(tx, userId, dto);
        if (quote.lines.length === 0) throw AppError.badRequest(Messages.CART_EMPTY);
        if (quote.couponError) throw AppError.conflict(quote.couponError);
        if (quote.total !== dto.expectedTotal) throw AppError.conflict(Messages.ORDER_TOTAL_CHANGED);

        const destination = await this.resolveDestination(tx, userId, dto);

        // Trừ kho có điều kiện: 2 người cùng mua món cuối thì chỉ 1 người thành công.
        // Sắp theo id để các đơn khóa dòng cùng thứ tự, tránh deadlock
        for (const { variant, quantity } of [...quote.lines].sort((a, b) => a.variant.id - b.variant.id)) {
          const { count } = await tx.productVariant.updateMany({
            where: { id: variant.id, isActive: true, product: { status: "ACTIVE" }, stock: { gte: quantity } },
            data: { stock: { decrement: quantity } },
          });
          if (count === 0) throw AppError.conflict(`"${variant.product.name}" không còn đủ hàng`);
        }

        if (quote.coupon) {
          const { id, usageLimit } = quote.coupon;
          const { count } = await tx.coupon.updateMany({
            where: { id, ...(usageLimit !== null && { usedCount: { lt: usageLimit } }) },
            data: { usedCount: { increment: 1 } },
          });
          if (count === 0) throw AppError.conflict(Messages.COUPON_USED_UP);
        }

        const order = await tx.order.create({
          data: {
            code: this.generateCode(),
            userId,
            subtotal: quote.subtotal,
            discountAmount: quote.discount,
            shippingFee: quote.shippingFee,
            total: quote.total,
            note: dto.note || null,
            deliveryMethod: dto.deliveryMethod,
            ...destination,
            ...(quote.coupon && {
              couponId: quote.coupon.id,
              couponCode: quote.coupon.code,
              couponUsage: { create: { couponId: quote.coupon.id, userId } },
            }),
            items: {
              create: quote.lines.map(({ variant, quantity }) => ({
                variantId: variant.id,
                productName: variant.product.name,
                variantName: variant.name,
                sku: variant.sku,
                imageUrl: variant.product.thumbnailUrl,
                unitPrice: variant.salePrice ?? variant.price,
                quantity,
              })),
            },
            payments: { create: { method: dto.paymentMethod, amount: quote.total } },
            statusHistory: {
              create: { toStatus: "PENDING", note: "Khách đặt hàng thành công", changedById: userId },
            },
          },
          select: { publicId: true, code: true },
        });

        if (!dto.items) {
          const ordered = quote.lines.map((l) => l.variant.id);
          await tx.cartItem.deleteMany({ where: { cart: { userId }, variantId: { in: ordered } } });
        }
        return { id: order.publicId, code: order.code };
      },
      { timeout: 15_000 },
    );
  }

  async list(userId: number, { status, search, page, limit }: ListOrdersQuery) {
    const where: Prisma.OrderWhereInput = {
      userId,
      ...(status !== "all" && { status: { in: STATUS_GROUPS[status] } }),
      ...(search && {
        OR: [{ code: { contains: search } }, { items: { some: { productName: { contains: search } } } }],
      }),
    };
    const [orders, total, groups, spent] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: orderSelect,
      }),
      prisma.order.count({ where }),
      prisma.order.groupBy({ by: ["status"], where: { userId }, _count: true }),
      prisma.order.aggregate({ where: { userId, status: "DELIVERED" }, _sum: { total: true } }),
    ]);

    const countOf = (statuses: OrderStatus[]) =>
      groups.filter((g) => statuses.includes(g.status)).reduce((sum, g) => sum + g._count, 0);
    return {
      items: orders.map(toOrder),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
      counts: {
        all: groups.reduce((sum, g) => sum + g._count, 0),
        pending: countOf(STATUS_GROUPS.pending),
        processing: countOf(STATUS_GROUPS.processing),
        shipping: countOf(STATUS_GROUPS.shipping),
        completed: countOf(STATUS_GROUPS.completed),
        cancelled: countOf(STATUS_GROUPS.cancelled),
      },
      totalSpent: Number(spent._sum.total ?? 0),
    };
  }

  async detail(userId: number, publicId: string) {
    const order = await prisma.order.findFirst({
      where: { publicId, userId },
      select: {
        ...orderSelect,
        statusHistory: {
          orderBy: [{ createdAt: "asc" }, { id: "asc" }],
          select: { publicId: true, toStatus: true, note: true, createdAt: true },
        },
      },
    });
    if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

    const { statusHistory, ...rest } = order;
    return {
      ...toOrder(rest),
      history: statusHistory.map(({ publicId: id, toStatus, ...h }) => ({ id, status: toStatus, ...h })),
    };
  }

  /** Khách chỉ tự hủy được khi shop chưa xác nhận: trả lại kho và lượt dùng mã */
  async cancel(userId: number, publicId: string, reason: string) {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { publicId, userId },
        select: { id: true, couponId: true, items: { select: { variantId: true, quantity: true } } },
      });
      if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

      // Điều kiện PENDING nằm trong lệnh UPDATE: bấm 2 lần không cộng kho 2 lần
      const { count } = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING" },
        data: { status: "CANCELLED", cancelReason: reason },
      });
      if (count === 0) throw AppError.conflict(Messages.ORDER_CANNOT_CANCEL);

      for (const { variantId, quantity } of [...order.items].sort((a, b) => (a.variantId ?? 0) - (b.variantId ?? 0))) {
        if (variantId === null) continue;
        await tx.productVariant.update({ where: { id: variantId }, data: { stock: { increment: quantity } } });
      }

      const { count: usages } = await tx.couponUsage.deleteMany({ where: { orderId: order.id } });
      if (usages && order.couponId) {
        await tx.coupon.updateMany({
          where: { id: order.couponId, usedCount: { gt: 0 } },
          data: { usedCount: { decrement: 1 } },
        });
      }
      await tx.payment.updateMany({ where: { orderId: order.id, status: "PENDING" }, data: { status: "FAILED" } });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: "PENDING",
          toStatus: "CANCELLED",
          note: `Đơn hàng đã bị hủy: ${reason}`,
          changedById: userId,
        },
      });
    });
    return this.detail(userId, publicId);
  }

  /** Cho lại vào giỏ những món còn mua được, món nào không được thì báo tên */
  async reorder(userId: number, publicId: string) {
    const order = await prisma.order.findFirst({
      where: { publicId, userId },
      select: {
        items: { select: { productName: true, quantity: true, variant: { select: { publicId: true } } } },
      },
    });
    if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

    const skipped: string[] = [];
    for (const { productName, quantity, variant } of order.items) {
      try {
        if (!variant) throw AppError.notFound(Messages.PRODUCT_UNAVAILABLE);
        await cartService.addItem(userId, { variantId: variant.publicId, quantity });
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        skipped.push(productName);
      }
    }
    return { added: order.items.length - skipped.length, skipped };
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /** Nguồn duy nhất tính tiền: trang thanh toán và lúc tạo đơn đều đi qua đây */
  private async quote(db: Db, userId: number, { items, couponCode, deliveryMethod }: PreviewOrderDto) {
    const lines = items ? await this.linesFromItems(db, items) : await this.linesFromCart(db, userId);
    const subtotal = lines.reduce((sum, l) => sum + Number(l.variant.salePrice ?? l.variant.price) * l.quantity, 0);
    const shippingFee =
      lines.length === 0 || deliveryMethod === "STORE" || subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;

    const applied = couponCode ? await couponService.evaluate(db, couponCode, userId, subtotal) : null;
    const discount = applied?.discount ?? 0;
    return {
      lines,
      subtotal,
      shippingFee,
      discount,
      coupon: applied?.coupon ?? null,
      couponError: applied?.error ?? null,
      total: subtotal - discount + shippingFee,
    };
  }

  private async linesFromCart(db: Db, userId: number) {
    const items = await db.cartItem.findMany({
      where: { cart: { userId } },
      orderBy: { id: "desc" },
      select: { publicId: true, quantity: true, variant: { select: lineVariantSelect } },
    });
    return items.map((i) => ({ cartItemId: i.publicId as string | null, variant: i.variant, quantity: i.quantity }));
  }

  private async linesFromItems(db: Db, items: NonNullable<PreviewOrderDto["items"]>) {
    const variants = await db.productVariant.findMany({
      where: { publicId: { in: items.map((i) => i.variantId) } },
      select: lineVariantSelect,
    });
    return items.map(({ variantId, quantity }) => {
      const variant = variants.find((v) => v.publicId === variantId);
      if (!variant) throw AppError.notFound(Messages.PRODUCT_UNAVAILABLE);
      return { cartItemId: null as string | null, variant, quantity };
    });
  }

  private async resolveDestination(db: Db, userId: number, dto: CreateOrderDto) {
    if (dto.deliveryMethod === "STORE") {
      const store = STORES.find((s) => s.id === dto.storeId);
      if (!store) throw AppError.badRequest(Messages.STORE_INVALID);
      const { name, street, ward, province } = store;
      return { recipientName: dto.recipientName, phone: dto.phone, storeName: name, street, ward, province };
    }
    const address = await db.address.findFirst({
      where: { publicId: dto.addressId, userId },
      select: { recipientName: true, phone: true, province: true, district: true, ward: true, street: true },
    });
    if (!address) throw AppError.badRequest(Messages.DELIVERY_ADDRESS_REQUIRED);
    return address;
  }

  /** TNT + yymmdd (giờ VN) + 6 số ngẫu nhiên: không lộ số đơn trong ngày */
  private generateCode() {
    const vnDate = new Date(Date.now() + 7 * 3_600_000).toISOString().slice(2, 10).replace(/-/g, "");
    return `TNT${vnDate}${String(randomInt(1_000_000)).padStart(6, "0")}`;
  }
}

export const orderService = new OrderService();
