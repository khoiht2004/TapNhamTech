import type { Prisma } from "@generated/prisma/client.js";
import { audit, diff } from "@src/modules/audit/audit.js";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import type { AddFlashSaleItemDto, SaveFlashSaleDto, UpdateFlashSaleItemDto } from "./flash-sales.schema.js";

const saleSelect = {
  publicId: true,
  name: true,
  description: true,
  startsAt: true,
  endsAt: true,
  isActive: true,
  items: {
    orderBy: { id: "desc" },
    select: {
      publicId: true,
      salePrice: true,
      quantity: true,
      soldCount: true,
      variant: {
        select: {
          name: true,
          sku: true,
          price: true,
          salePrice: true,
          stock: true,
          isActive: true,
          product: { select: { name: true, thumbnailUrl: true, status: true } },
        },
      },
    },
  },
} satisfies Prisma.FlashSaleSelect;

function toSale({ publicId, items, ...sale }: Prisma.FlashSaleGetPayload<{ select: typeof saleSelect }>) {
  const now = new Date();
  return {
    id: publicId,
    ...sale,
    status: !sale.isActive ? "paused" : now < sale.startsAt ? "upcoming" : now >= sale.endsAt ? "ended" : "running",
    items: items.map(({ publicId: id, salePrice, quantity, soldCount, variant }) => ({
      id,
      productName: variant.product.name,
      variantName: variant.name,
      sku: variant.sku,
      thumbnailUrl: variant.product.thumbnailUrl,
      price: Number(variant.price),
      /** Giá đang bán khi không có flash sale */
      sellingPrice: Number(variant.salePrice ?? variant.price),
      salePrice: Number(salePrice),
      quantity,
      soldCount,
      stock: variant.stock,
      isSelling: variant.isActive && variant.product.status === "ACTIVE",
    })),
  };
}

class AdminFlashSalesService {
  async list() {
    const sales = await prisma.flashSale.findMany({
      orderBy: [{ startsAt: "desc" }, { id: "desc" }],
      select: saleSelect,
    });
    return sales.map(toSale);
  }

  async create(dto: SaveFlashSaleDto) {
    const sale = toSale(await prisma.flashSale.create({ data: dto, select: saleSelect }));
    await audit(prisma, { action: "flash_sale.created", entityType: "flash_sale", entityId: sale.id, summary: `Tạo flash sale ${sale.name}` });
    return sale;
  }

  async update(publicId: string, dto: SaveFlashSaleDto) {
    const before = await prisma.flashSale.findUnique({ where: { publicId }, select: { name: true, description: true, startsAt: true, endsAt: true, isActive: true } });
    if (!before) throw AppError.notFound(Messages.FLASH_SALE_NOT_FOUND);
    const sale = toSale(await prisma.flashSale.update({ where: { publicId }, data: dto, select: saleSelect }));
    const changes = diff(before, sale, ["name", "description", "startsAt", "endsAt", "isActive"]);
    if (changes) await audit(prisma, { action: "flash_sale.updated", entityType: "flash_sale", entityId: publicId, summary: `Sửa flash sale ${sale.name}`, changes });
    return sale;
  }

  async setActive(publicId: string, isActive: boolean) {
    await this.findId(publicId);
    const sale = toSale(await prisma.flashSale.update({ where: { publicId }, data: { isActive }, select: saleSelect }));
    await audit(prisma, {
      action: isActive ? "flash_sale.enabled" : "flash_sale.paused",
      entityType: "flash_sale",
      entityId: publicId,
      summary: `${isActive ? "Bật" : "Tạm dừng"} flash sale ${sale.name}`,
    });
    return sale;
  }

  async addItem(publicId: string, { variantId, ...item }: AddFlashSaleItemDto) {
    const flashSaleId = await this.findId(publicId);
    const variant = await prisma.productVariant.findUnique({
      where: { publicId: variantId },
      select: {
        id: true,
        price: true,
        salePrice: true,
        stock: true,
        isActive: true,
        product: { select: { status: true } },
      },
    });
    if (!variant?.isActive || variant.product.status !== "ACTIVE") throw AppError.notFound(Messages.VARIANT_NOT_FOUND);
    this.assertItem(item, variant, 0);

    const isAdded = await prisma.flashSaleItem.count({ where: { flashSaleId, variantId: variant.id } });
    if (isAdded) throw AppError.conflict(Messages.FLASH_SALE_ITEM_EXISTS);
    await prisma.flashSaleItem.create({ data: { ...item, flashSaleId, variantId: variant.id } });
    return this.detail(publicId);
  }

  async updateItem(publicId: string, itemId: string, dto: UpdateFlashSaleItemDto) {
    const item = await this.findItem(publicId, itemId);
    this.assertItem(dto, item.variant, item.soldCount);
    // Không cho số suất thấp hơn số đã bán (khách có thể vừa mua thêm trong lúc admin sửa)
    const { count } = await prisma.flashSaleItem.updateMany({
      where: { id: item.id, soldCount: { lte: dto.quantity } },
      data: dto,
    });
    if (count === 0) throw AppError.conflict(Messages.FLASH_SALE_QUANTITY_INVALID);
    return this.detail(publicId);
  }

  async removeItem(publicId: string, itemId: string) {
    const { id } = await this.findItem(publicId, itemId);
    await prisma.flashSaleItem.delete({ where: { id } });
    return this.detail(publicId);
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private async detail(publicId: string) {
    return toSale(await prisma.flashSale.findUniqueOrThrow({ where: { publicId }, select: saleSelect }));
  }

  private assertItem(
    { salePrice, quantity }: UpdateFlashSaleItemDto,
    variant: { price: Prisma.Decimal; salePrice: Prisma.Decimal | null; stock: number },
    soldCount: number,
  ) {
    if (salePrice >= Number(variant.salePrice ?? variant.price)) {
      throw AppError.badRequest(Messages.FLASH_SALE_PRICE_INVALID);
    }
    if (quantity - soldCount > variant.stock) {
      throw AppError.badRequest(`${Messages.FLASH_SALE_STOCK_INVALID} (còn ${variant.stock})`);
    }
  }

  private async findId(publicId: string) {
    const sale = await prisma.flashSale.findUnique({ where: { publicId }, select: { id: true } });
    if (!sale) throw AppError.notFound(Messages.FLASH_SALE_NOT_FOUND);
    return sale.id;
  }

  private async findItem(saleId: string, itemId: string) {
    const item = await prisma.flashSaleItem.findFirst({
      where: { publicId: itemId, flashSale: { publicId: saleId } },
      select: { id: true, soldCount: true, variant: { select: { price: true, salePrice: true, stock: true } } },
    });
    if (!item) throw AppError.notFound(Messages.FLASH_SALE_ITEM_NOT_FOUND);
    return item;
  }
}

export const adminFlashSalesService = new AdminFlashSalesService();
