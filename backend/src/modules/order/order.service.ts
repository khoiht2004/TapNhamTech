import { randomInt } from "node:crypto";
import type { OrderStatus, Prisma } from "@generated/prisma/client.js";
import {
  BANK_TRANSFER_HOLD_MINUTES,
  FREE_SHIPPING_FROM,
  Messages,
  SHIPPING_FEE,
} from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { cartService } from "@src/modules/cart/cart.service.js";
import { lineVariantSelect, toLine } from "@src/modules/cart/purchase-line.js";
import { resolvePrice } from "@src/modules/pricing/variant-price.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";
import { notificationService } from "@src/modules/notification/notification.service.js";
import { bankAccountService } from "@src/modules/payment/bank-account.service.js";
import { couponService } from "./coupon.service.js";
import { releaseOrder } from "./release-order.js";
import { findFulfillingStores, pickNearest, reserveAtStore, type StockLine } from "./store-reservation.js";
import type {
  CreateOrderDto,
  ListOrdersQuery,
  PreviewOrderDto,
} from "./order.schema.js";

type Db = Prisma.TransactionClient;

const STATUS_GROUPS = {
  pending: ["PENDING"],
  processing: ["CONFIRMED", "PACKING"],
  shipping: ["SHIPPING"],
  completed: ["DELIVERED"],
  cancelled: ["CANCELLED", "RETURNED"],
} satisfies Record<Exclude<ListOrdersQuery["status"], "all">, OrderStatus[]>;

export const orderSelect = {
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
      variant: {
        select: { product: { select: { slug: true, status: true } } },
      },
    },
  },
  payments: {
    orderBy: { id: "desc" },
    take: 1,
    select: { method: true, status: true, expiresAt: true },
  },
} satisfies Prisma.OrderSelect;

export function toOrder(
  order: Prisma.OrderGetPayload<{ select: typeof orderSelect }>,
) {
  const {
    publicId,
    items,
    payments,
    subtotal,
    discountAmount,
    shippingFee,
    total,
    ...rest
  } = order;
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

const toStockLines = (lines: { variant: { id: number; name: string; product: { name: string } }; quantity: number }[]): StockLine[] =>
  lines.map(({ variant, quantity }) => ({ variantId: variant.id, quantity, label: `${variant.product.name} (${variant.name})` }));

class OrderService {
  async preview(userId: number, dto: PreviewOrderDto) {
    const {
      lines,
      subtotal,
      shippingFee,
      discount,
      coupon,
      couponError,
      total,
    } = await this.quote(prisma, userId, dto);
    const fulfillingStores = await findFulfillingStores(prisma, toStockLines(lines));
    return {
      /** publicId các cửa hàng đủ hàng trọn đơn. Rỗng = không đặt được (giao hay nhận đều không) */
      fulfillingStoreIds: fulfillingStores.map((s) => s.publicId),
      items: lines.map(({ cartItemId, variant, quantity }) => ({
        cartItemId,
        ...toLine(variant, quantity),
      })),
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
        if (quote.lines.length === 0)
          throw AppError.badRequest(Messages.CART_EMPTY);
        if (quote.couponError) throw AppError.conflict(quote.couponError);
        if (quote.total !== dto.expectedTotal)
          throw AppError.conflict(Messages.ORDER_TOTAL_CHANGED);

        const { provinceCode, ...destination } = await this.resolveDestination(tx, userId, dto);

        // Chuyển khoản cần tài khoản nhận đã cấu hình; tiền tố + mã đơn = nội dung CK khách phải ghi
        let transferPrefix: string | null = null;
        if (dto.paymentMethod === "BANK_TRANSFER") {
          const account = await bankAccountService.getActive();
          if (!account) throw AppError.badRequest("Cửa hàng chưa mở thanh toán chuyển khoản, vui lòng chọn COD");
          if (quote.total <= 0) throw AppError.badRequest("Đơn 0đ không cần chuyển khoản, vui lòng chọn COD");
          transferPrefix = account.transferPrefix;
        }

        // Trừ kho có điều kiện: 2 người cùng mua món cuối thì chỉ 1 người thành công.
        // Sắp theo id để các đơn khóa dòng cùng thứ tự, tránh deadlock
        for (const { variant, quantity } of [...quote.lines].sort(
          (a, b) => a.variant.id - b.variant.id,
        )) {
          const { count } = await tx.productVariant.updateMany({
            where: {
              id: variant.id,
              isActive: true,
              product: { status: "ACTIVE" },
              stock: { gte: quantity },
            },
            data: { stock: { decrement: quantity } },
          });
          if (count === 0)
            throw AppError.conflict(
              `"${variant.product.name}" không còn đủ hàng`,
            );
        }

        // Giữ hàng tại 1 chi nhánh đủ TRỌN đơn ngay lúc đặt: bước xác nhận không thể thiếu hàng nữa
        const stockLines = toStockLines(quote.lines);
        const candidates = await findFulfillingStores(tx, stockLines);
        const reservedStore =
          dto.deliveryMethod === "STORE"
            ? candidates.find((s) => s.id === destination.pickupStoreId)
            : pickNearest(candidates, provinceCode);
        if (!reservedStore) {
          throw AppError.conflict(
            dto.deliveryMethod === "STORE"
              ? `Cửa hàng "${destination.storeName}" không đủ hàng cho đơn này${candidates.length ? `, bạn có thể nhận tại: ${candidates.map((s) => s.name).join(", ")}` : ""}`
              : "Không chi nhánh nào còn đủ hàng cho trọn đơn này, vui lòng giảm số lượng hoặc bớt sản phẩm",
          );
        }
        await reserveAtStore(tx, reservedStore, stockLines);

        // Giữ suất flash sale, cũng có điều kiện như trừ kho
        const flashLines = quote.lines
          .flatMap((l) => (l.flash ? [{ ...l, flash: l.flash }] : []))
          .sort((a, b) => a.flash.id - b.flash.id);
        for (const { variant, quantity, flash } of flashLines) {
          const { count } = await tx.flashSaleItem.updateMany({
            where: {
              id: flash.id,
              soldCount: { lte: flash.quantity - quantity },
            },
            data: { soldCount: { increment: quantity } },
          });
          if (count === 0)
            throw AppError.conflict(
              `"${variant.product.name}" không còn đủ suất flash sale`,
            );
        }

        if (quote.coupon) {
          const { id, usageLimit } = quote.coupon;
          const { count } = await tx.coupon.updateMany({
            where: {
              id,
              ...(usageLimit !== null && { usedCount: { lt: usageLimit } }),
            },
            data: { usedCount: { increment: 1 } },
          });
          if (count === 0) throw AppError.conflict(Messages.COUPON_USED_UP);
          // Mã gõ tay cũng vào kho: hủy đơn thì khách vẫn thấy mã để dùng lại
          await tx.userCoupon.createMany({
            data: [{ userId, couponId: id }],
            skipDuplicates: true,
          });
        }

        const code = this.generateCode();
        const order = await tx.order.create({
          data: {
            code,
            userId,
            subtotal: quote.subtotal,
            discountAmount: quote.discount,
            shippingFee: quote.shippingFee,
            total: quote.total,
            note: dto.note || null,
            deliveryMethod: dto.deliveryMethod,
            reservedStoreId: reservedStore.id,
            ...destination,
            ...(quote.coupon && {
              couponId: quote.coupon.id,
              couponCode: quote.coupon.code,
              couponUsage: { create: { couponId: quote.coupon.id, userId } },
            }),
            items: {
              create: quote.lines.map(
                ({ variant, quantity, unitPrice, flash }) => ({
                  variantId: variant.id,
                  productName: variant.product.name,
                  variantName: variant.name,
                  sku: variant.sku,
                  imageUrl: variant.product.thumbnailUrl,
                  unitPrice,
                  flashSaleItemId: flash?.id ?? null,
                  quantity,
                }),
              ),
            },
            payments: {
              create: {
                method: dto.paymentMethod,
                amount: quote.total,
                ...(transferPrefix && {
                  paymentCode: `${transferPrefix}${code}`,
                  expiresAt: new Date(Date.now() + BANK_TRANSFER_HOLD_MINUTES * 60_000),
                }),
              },
            },
            statusHistory: {
              create: {
                toStatus: "PENDING",
                note: "Khách đặt hàng thành công",
                changedById: userId,
              },
            },
          },
          select: { id: true, publicId: true, code: true },
        });

        for (const { variant, quantity } of quote.lines) {
          await recordStock(tx, {
            variantId: variant.id,
            storeId: reservedStore.id,
            change: -quantity,
            reason: "ORDER",
            orderId: order.id,
            userId,
            note: `Giữ hàng tại ${reservedStore.name}`,
          });
        }

        // Cùng transaction: đơn lỗi thì không có thông báo
        await notificationService.orderCreated(tx, {
          publicId: order.publicId,
          code: order.code,
          itemCount: quote.lines.reduce((sum, l) => sum + l.quantity, 0),
          total: Number(quote.total),
        });
        await notificationService.lowStock(tx, quote.lines.map((l) => l.variant.id));

        if (!dto.items) {
          const ordered = quote.lines.map((l) => l.variant.id);
          await tx.cartItem.deleteMany({
            where: { cart: { userId }, variantId: { in: ordered } },
          });
        }
        return { id: order.publicId, code: order.code, paymentMethod: dto.paymentMethod };
      },
      { timeout: 15_000 },
    );
  }

  async list(userId: number, { status, search, page, limit }: ListOrdersQuery) {
    const where: Prisma.OrderWhereInput = {
      userId,
      ...(status !== "all" && { status: { in: STATUS_GROUPS[status] } }),
      ...(search && {
        OR: [
          { code: { contains: search } },
          { items: { some: { productName: { contains: search } } } },
        ],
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
      prisma.order.aggregate({
        where: { userId, status: "DELIVERED" },
        _sum: { total: true },
      }),
    ]);

    const countOf = (statuses: OrderStatus[]) =>
      groups
        .filter((g) => statuses.includes(g.status))
        .reduce((sum, g) => sum + g._count, 0);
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
          select: {
            publicId: true,
            toStatus: true,
            note: true,
            createdAt: true,
          },
        },
        refundRequests: { orderBy: { id: "asc" }, select: { amount: true, status: true, processedAt: true } },
      },
    });
    if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

    const { statusHistory, refundRequests, ...rest } = order;
    return {
      ...toOrder(rest),
      /** Khoản shop đang/đã hoàn cho khách (đơn chuyển khoản bị hủy, chuyển dư) */
      refunds: refundRequests.map((r) => ({ ...r, amount: Number(r.amount) })),
      history: statusHistory.map(({ publicId: id, toStatus, ...h }) => ({
        id,
        status: toStatus,
        ...h,
      })),
    };
  }

  /** Khách chỉ tự hủy được khi shop chưa xác nhận: trả lại kho và lượt dùng mã */
  async cancel(userId: number, publicId: string, reason: string) {
    await prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { publicId, userId },
        select: { id: true, code: true },
      });
      if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

      // Điều kiện PENDING nằm trong lệnh UPDATE: bấm 2 lần không cộng kho 2 lần
      const { count } = await tx.order.updateMany({
        where: { id: order.id, status: "PENDING" },
        data: { status: "CANCELLED", cancelReason: reason },
      });
      if (count === 0) throw AppError.conflict(Messages.ORDER_CANNOT_CANCEL);

      await releaseOrder(tx, order.id, userId);
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: "PENDING",
          toStatus: "CANCELLED",
          note: `Đơn hàng đã bị hủy: ${reason}`,
          changedById: userId,
        },
      });
      await notificationService.orderCancelledByCustomer(tx, { publicId, code: order.code, reason });
    });
    return this.detail(userId, publicId);
  }

  /** Cho lại vào giỏ những món còn mua được, món nào không được thì báo tên */
  async reorder(userId: number, publicId: string) {
    const order = await prisma.order.findFirst({
      where: { publicId, userId },
      select: {
        items: {
          select: {
            productName: true,
            quantity: true,
            variant: { select: { publicId: true } },
          },
        },
      },
    });
    if (!order) throw AppError.notFound(Messages.ORDER_NOT_FOUND);

    const skipped: string[] = [];
    for (const { productName, quantity, variant } of order.items) {
      try {
        if (!variant) throw AppError.notFound(Messages.PRODUCT_UNAVAILABLE);
        await cartService.addItem(userId, {
          variantId: variant.publicId,
          quantity,
        });
      } catch (error) {
        if (!(error instanceof AppError)) throw error;
        skipped.push(productName);
      }
    }
    return { added: order.items.length - skipped.length, skipped };
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  /** Nguồn duy nhất tính tiền: trang thanh toán và lúc tạo đơn đều đi qua đây */
  private async quote(
    db: Db,
    userId: number,
    { items, couponCode, deliveryMethod }: PreviewOrderDto,
  ) {
    const rawLines = items
      ? await this.linesFromItems(db, items)
      : await this.linesFromCart(db, userId);
    const lines = rawLines.map((l) => {
      const { unitPrice, flash } = resolvePrice(l.variant);
      return { ...l, unitPrice, flash };
    });
    const subtotal = lines.reduce(
      (sum, l) => sum + l.unitPrice * l.quantity,
      0,
    );
    const shippingFee =
      lines.length === 0 ||
      deliveryMethod === "STORE" ||
      subtotal >= FREE_SHIPPING_FROM
        ? 0
        : SHIPPING_FEE;

    const applied = couponCode
      ? await couponService.evaluate(db, couponCode, userId, subtotal)
      : null;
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
      select: {
        publicId: true,
        quantity: true,
        variant: { select: lineVariantSelect() },
      },
    });
    return items.map((i) => ({
      cartItemId: i.publicId as string | null,
      variant: i.variant,
      quantity: i.quantity,
    }));
  }

  private async linesFromItems(
    db: Db,
    items: NonNullable<PreviewOrderDto["items"]>,
  ) {
    const variants = await db.productVariant.findMany({
      where: { publicId: { in: items.map((i) => i.variantId) } },
      select: lineVariantSelect(),
    });
    return items.map(({ variantId, quantity }) => {
      const variant = variants.find((v) => v.publicId === variantId);
      if (!variant) throw AppError.notFound(Messages.PRODUCT_UNAVAILABLE);
      return { cartItemId: null as string | null, variant, quantity };
    });
  }

  private async resolveDestination(
    db: Db,
    userId: number,
    dto: CreateOrderDto,
  ) {
    if (dto.deliveryMethod === "STORE") {
      const store = await db.store.findFirst({
        where: { publicId: dto.storeId, isActive: true },
        select: { id: true, name: true, street: true, ward: true, province: true },
      });
      if (!store) throw AppError.badRequest(Messages.STORE_INVALID);
      const { id: pickupStoreId, name, street, ward, province } = store;
      return {
        provinceCode: null as string | null,
        recipientName: dto.recipientName,
        phone: dto.phone,
        pickupStoreId,
        storeName: name,
        street,
        ward,
        province,
      };
    }
    const address = await db.address.findFirst({
      where: { publicId: dto.addressId, userId },
      select: {
        recipientName: true,
        phone: true,
        province: true,
        district: true,
        ward: true,
        street: true,
        provinceCode: true,
      },
    });
    if (!address) throw AppError.badRequest(Messages.DELIVERY_ADDRESS_REQUIRED);
    return { ...address, pickupStoreId: null as number | null, storeName: null as string | null };
  }

  /** yymmdd (giờ VN) + 6 số ngẫu nhiên: không lộ số đơn trong ngày. Đơn seed cũ có tiền tố TNT */
  private generateCode() {
    const vnDate = new Date(Date.now() + 7 * 3_600_000)
      .toISOString()
      .slice(2, 10)
      .replace(/-/g, "");
    return `${vnDate}${String(randomInt(1_000_000)).padStart(6, "0")}`;
  }
}

export const orderService = new OrderService();
