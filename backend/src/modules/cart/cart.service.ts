import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import type { AddCartItemDto } from "./cart.schema.js";
import { isSellable, lineVariantSelect, maxQuantityOf, toLine, type LineVariant } from "./purchase-line.js";

class CartService {
  async getCart(userId: number) {
    const items = await prisma.cartItem.findMany({
      where: { cart: { userId } },
      orderBy: { id: "desc" },
      select: { publicId: true, quantity: true, variant: { select: lineVariantSelect } },
    });
    const lines = items.map((i) => ({ id: i.publicId, ...toLine(i.variant, i.quantity) }));
    return {
      items: lines,
      totalQuantity: lines.reduce((sum, l) => sum + l.quantity, 0),
      subtotal: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
    };
  }

  async addItem(userId: number, dto: AddCartItemDto) {
    const variant = dto.variantId
      ? await prisma.productVariant.findUnique({ where: { publicId: dto.variantId }, select: lineVariantSelect })
      : await this.findDefaultVariant(dto.productId!);
    if (!variant || !isSellable(variant)) throw AppError.notFound(Messages.PRODUCT_UNAVAILABLE);

    const { id: cartId } = await prisma.cart.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true },
    });
    const key = { cartId_variantId: { cartId, variantId: variant.id } };

    await prisma.$transaction(async (tx) => {
      // Cộng trước rồi mới kiểm tra: 2 request song song không vượt được giới hạn
      const item = await tx.cartItem.upsert({
        where: key,
        create: { cartId, variantId: variant.id, quantity: dto.quantity },
        update: { quantity: { increment: dto.quantity } },
        select: { quantity: true },
      });
      this.assertQuantity(variant, item.quantity);
    });
    return this.getCart(userId);
  }

  async updateItem(userId: number, publicId: string, quantity: number) {
    const item = await prisma.cartItem.findFirst({
      where: { publicId, cart: { userId } },
      select: { id: true, quantity: true, variant: { select: lineVariantSelect } },
    });
    if (!item) throw AppError.notFound(Messages.CART_ITEM_NOT_FOUND);

    // Giảm thì luôn cho phép, kể cả khi kho đã tụt dưới số lượng mới
    if (quantity > item.quantity) this.assertQuantity(item.variant, quantity);
    await prisma.cartItem.updateMany({ where: { id: item.id }, data: { quantity } });
    return this.getCart(userId);
  }

  async removeItem(userId: number, publicId: string) {
    await prisma.cartItem.deleteMany({ where: { publicId, cart: { userId } } });
    return this.getCart(userId);
  }

  private assertQuantity(variant: LineVariant, quantity: number) {
    const max = maxQuantityOf(variant);
    if (max === 0) throw AppError.conflict(Messages.OUT_OF_STOCK);
    if (quantity > max) throw AppError.conflict(`Sản phẩm này chỉ mua được tối đa ${max} cái`);
  }

  /** Cùng quy tắc với defaultVariantId ở trang chi tiết: còn hàng → đang giảm giá → rẻ nhất */
  private async findDefaultVariant(productId: string) {
    const variants = await prisma.productVariant.findMany({
      where: { isActive: true, product: { publicId: productId } },
      orderBy: { sortOrder: "asc" },
      select: lineVariantSelect,
    });
    const price = (v: LineVariant) => Number(v.salePrice ?? v.price);
    return variants.sort(
      (a, b) =>
        Number(b.stock > 0) - Number(a.stock > 0) ||
        Number(b.salePrice !== null) - Number(a.salePrice !== null) ||
        price(a) - price(b),
    )[0];
  }
}

export const cartService = new CartService();
