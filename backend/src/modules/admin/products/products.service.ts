import type { Prisma } from "@generated/prisma/client.js";
import { LOW_STOCK_THRESHOLD, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { destroyImages } from "@src/lib/cloudinary.js";
import { prisma } from "@src/lib/prisma.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";
import { priceSelect, resolvePrice } from "@src/modules/pricing/variant-price.js";
import { toFulltextQuery } from "@src/utils/fulltext.js";
import { uniqueSlug } from "@src/utils/slug.js";
import { toPagination } from "../admin.schema.js";
import type {
  ListAdminProductsQuery,
  ListStockMovementsQuery,
  SaveProductDto,
  SetProductStatusDto,
} from "./products.schema.js";
import { stockFilter } from "./stock-filter.js";

const VARIANT_SEARCH_LIMIT = 20;
/** Số sản phẩm mới nhất dùng để gợi ý tên thông số */
const SPEC_SAMPLE_SIZE = 100;

type SpecItem = { label: string; value: string };

const toSpecs = (specs: Prisma.JsonValue) => (Array.isArray(specs) ? (specs as SpecItem[]) : []);

/** Mô tả gõ chữ thường (không có thẻ HTML) → chia đoạn bằng thẻ <p> để trang bán hàng xuống dòng đúng */
function toHtml(text: string) {
  if (!text || /<[a-z][\s\S]*>/i.test(text)) return text || null;
  const escaped = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return escaped
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, "<br>")}</p>`)
    .join("");
}

class AdminProductsService {
  async list({ search, status, category, stock, page, limit }: ListAdminProductsQuery) {
    const where: Prisma.ProductWhereInput = {
      AND: [
        ...(search ? [await this.searchWhere(search)] : []),
        ...(stock ? [stockFilter[stock]] : []),
      ],
      ...(status !== "all" && { status }),
      ...(category && { category: { OR: [{ publicId: category }, { parent: { publicId: category } }] } }),
    };
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          publicId: true,
          name: true,
          slug: true,
          status: true,
          thumbnailUrl: true,
          category: { select: { name: true } },
          variants: {
            orderBy: { sortOrder: "asc" },
            select: { ...priceSelect(), sku: true, isActive: true, stock: true },
          },
        },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      items: products.map(({ publicId, category: c, variants, ...p }) => {
        const selling = variants.filter((v) => v.isActive);
        const prices = (selling.length ? selling : variants).map((v) => resolvePrice(v).unitPrice);
        return {
          id: publicId,
          ...p,
          category: c.name,
          sku: variants[0]?.sku ?? null,
          variantCount: variants.length,
          minPrice: prices.length ? Math.min(...prices) : 0,
          maxPrice: prices.length ? Math.max(...prices) : 0,
          stock: selling.reduce((sum, v) => sum + v.stock, 0),
          hasLowStock: selling.some((v) => v.stock <= LOW_STOCK_THRESHOLD),
        };
      }),
      pagination: toPagination(page, limit, total),
    };
  }

  async detail(publicId: string) {
    const product = await prisma.product.findUnique({
      where: { publicId },
      select: {
        publicId: true,
        name: true,
        slug: true,
        status: true,
        shortDescription: true,
        description: true,
        specs: true,
        category: { select: { publicId: true } },
        brand: { select: { publicId: true } },
        images: { orderBy: { sortOrder: "asc" }, select: { publicId: true, url: true } },
        variants: {
          orderBy: { sortOrder: "asc" },
          select: { publicId: true, sku: true, name: true, price: true, salePrice: true, stock: true, isActive: true },
        },
      },
    });
    if (!product) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);

    const { publicId: id, category, brand, images, variants, specs, ...rest } = product;
    return {
      id,
      ...rest,
      categoryId: category.publicId,
      brandId: brand?.publicId ?? null,
      specs: toSpecs(specs),
      images: images.map((i) => ({ id: i.publicId, url: i.url })),
      variants: variants.map(({ publicId: variantId, price, salePrice, ...v }) => ({
        id: variantId,
        ...v,
        price: Number(price),
        salePrice: salePrice === null ? null : Number(salePrice),
      })),
    };
  }

  /**
   * Tên tìm bằng FULLTEXT (Prisma chưa hỗ trợ parser ngram nên lấy id bằng SQL), SKU vẫn LIKE
   * vì người dùng hay dán nguyên mã hoặc gõ phần đầu mã.
   */
  private async searchWhere(search: string): Promise<Prisma.ProductWhereInput> {
    const fulltext = toFulltextQuery(search);
    const nameMatch = fulltext
      ? {
          id: {
            in: (
              await prisma.$queryRaw<{ id: number }[]>`
                SELECT id FROM products WHERE MATCH(name) AGAINST (${fulltext} IN BOOLEAN MODE)`
            ).map((r) => Number(r.id)),
          },
        }
      : { name: { contains: search } };
    return { OR: [nameMatch, { variants: { some: { sku: { contains: search } } } }] };
  }

  /** Lịch sử kho của 1 sản phẩm, mới nhất trước */
  async listStockMovements(publicId: string, { variant, page, limit }: ListStockMovementsQuery) {
    const product = await prisma.product.findUnique({ where: { publicId }, select: { id: true } });
    if (!product) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
    const where: Prisma.StockMovementWhereInput = {
      variant: { productId: product.id, ...(variant && { publicId: variant }) },
    };
    const [rows, total] = await Promise.all([
      prisma.stockMovement.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          publicId: true,
          change: true,
          stockAfter: true,
          reason: true,
          note: true,
          createdAt: true,
          variant: { select: { publicId: true, sku: true, name: true } },
          order: { select: { publicId: true, code: true } },
          user: { select: { email: true, profile: { select: { fullName: true } } } },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);
    return {
      items: rows.map(({ publicId: id, variant: v, order, user, ...m }) => ({
        id,
        ...m,
        variant: { id: v.publicId, sku: v.sku, name: v.name },
        order: order && { id: order.publicId, code: order.code },
        actor: user && (user.profile?.fullName ?? user.email),
      })),
      pagination: toPagination(page, limit, total),
    };
  }

  async create(actorId: number, dto: SaveProductDto) {
    const data = await this.toProductData(dto);
    await this.assertSkusFree(dto);
    const slug = await uniqueSlug(dto.name, 280, async (s) => (await prisma.product.count({ where: { slug: s } })) > 0);
    const publicId = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          ...data,
          slug,
          images: { create: dto.images.map(({ url }, sortOrder) => ({ url, alt: dto.name, sortOrder })) },
          variants: {
            create: dto.variants.map(({ id: _id, loadedStock: _loadedStock, ...v }, sortOrder) => ({ ...v, sortOrder })),
          },
        },
        select: { publicId: true, variants: { select: { id: true, stock: true } } },
      });
      for (const { id, stock } of product.variants) {
        await recordStock(tx, { variantId: id, change: stock, reason: "INITIAL", userId: actorId });
      }
      return product.publicId;
    });
    return this.detail(publicId);
  }

  /** Phiên bản cũ không gửi lên thì giữ nguyên: chỉ ẩn bằng isActive, không xóa */
  async update(actorId: number, publicId: string, dto: SaveProductDto) {
    const current = await prisma.product.findUnique({
      where: { publicId },
      select: { id: true, variants: { select: { id: true, publicId: true } } },
    });
    if (!current) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
    const data = await this.toProductData(dto);
    await this.assertSkusFree(dto);
    const variantIds = new Map(current.variants.map((v) => [v.publicId, v.id]));

    const removedUrls = await prisma.$transaction(
      async (tx) => {
        await tx.product.update({ where: { id: current.id }, data });

        // Giữ dòng ảnh cũ (có thể đang gắn với 1 phiên bản), chỉ xóa ảnh đã bỏ
        const keptIds = dto.images.flatMap((i) => (i.id ? [i.id] : []));
        const removedWhere = { productId: current.id, publicId: { notIn: keptIds } };
        const removed = await tx.productImage.findMany({ where: removedWhere, select: { url: true } });
        await tx.productImage.deleteMany({ where: removedWhere });
        for (const [sortOrder, { id, url }] of dto.images.entries()) {
          if (id) {
            await tx.productImage.updateMany({ where: { publicId: id, productId: current.id }, data: { sortOrder } });
          } else {
            await tx.productImage.create({ data: { productId: current.id, url, alt: dto.name, sortOrder } });
          }
        }

        for (const [sortOrder, { id, stock, loadedStock, ...variant }] of dto.variants.entries()) {
          if (!id) {
            const { id: variantId } = await tx.productVariant.create({
              data: { ...variant, stock, sortOrder, productId: current.id },
              select: { id: true },
            });
            await recordStock(tx, { variantId, change: stock, reason: "INITIAL", userId: actorId, note: dto.stockNote });
            continue;
          }
          const variantId = variantIds.get(id);
          if (!variantId) throw AppError.notFound(Messages.VARIANT_NOT_FOUND);
          const change = stock - loadedStock;
          const { count } = await tx.productVariant.updateMany({
            where: { id: variantId, ...(change < 0 && { stock: { gte: -change } }) },
            data: { ...variant, sortOrder, stock: { increment: change } },
          });
          if (count === 0) throw AppError.conflict(Messages.STOCK_INVALID);
          await recordStock(tx, { variantId, change, reason: "ADMIN_ADJUST", userId: actorId, note: dto.stockNote });
        }
        return removed.map((i) => i.url);
      },
      { timeout: 15_000 },
    );
    destroyImages(removedUrls);
    return this.detail(publicId);
  }

  async setStatus(publicId: string, { status }: SetProductStatusDto) {
    const { count } = await prisma.product.updateMany({ where: { publicId }, data: { status } });
    if (count === 0) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
  }

  /** Tên thông số các sản phẩm cùng danh mục đang dùng, theo thứ tự thường gặp trên trang bán hàng */
  async listSpecLabels(category: string) {
    const products = await prisma.product.findMany({
      where: { category: { OR: [{ publicId: category }, { parent: { publicId: category } }] } },
      orderBy: { id: "desc" },
      take: SPEC_SAMPLE_SIZE,
      select: { specs: true },
    });
    const lists = products.map((p) => toSpecs(p.specs)).filter((specs) => specs.length > 0);
    const stats = new Map<string, { count: number; positions: number }>();
    for (const specs of lists) {
      specs.forEach(({ label }, position) => {
        const { count, positions } = stats.get(label) ?? { count: 0, positions: 0 };
        stats.set(label, { count: count + 1, positions: positions + position });
      });
    }
    return [...stats]
      .sort(([, a], [, b]) => a.positions / a.count - b.positions / b.count)
      .map(([label, { count }]) => ({ label, isCommon: count * 2 >= lists.length }));
  }

  /** Ô chọn sản phẩm của flash sale: chỉ phiên bản đang bán */
  async searchVariants(search: string) {
    const variants = await prisma.productVariant.findMany({
      where: {
        isActive: true,
        product: { status: "ACTIVE" },
        OR: [{ sku: { contains: search } }, { product: { name: { contains: search } } }],
      },
      orderBy: [{ productId: "desc" }, { sortOrder: "asc" }],
      take: VARIANT_SEARCH_LIMIT,
      select: {
        publicId: true,
        sku: true,
        name: true,
        price: true,
        salePrice: true,
        stock: true,
        product: { select: { name: true, thumbnailUrl: true } },
      },
    });
    return variants.map(({ publicId, product, price, salePrice, ...v }) => ({
      id: publicId,
      ...v,
      productName: product.name,
      thumbnailUrl: product.thumbnailUrl,
      price: Number(price),
      sellingPrice: Number(salePrice ?? price),
    }));
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private async toProductData(dto: SaveProductDto) {
    const [category, brand] = await Promise.all([
      prisma.category.findUnique({ where: { publicId: dto.categoryId }, select: { id: true } }),
      dto.brandId ? prisma.brand.findUnique({ where: { publicId: dto.brandId }, select: { id: true } }) : null,
    ]);
    if (!category) throw AppError.badRequest(Messages.CATEGORY_NOT_FOUND);
    if (dto.brandId && !brand) throw AppError.badRequest(Messages.BRAND_NOT_FOUND);
    return {
      name: dto.name,
      shortDescription: dto.shortDescription || null,
      description: toHtml(dto.description),
      specs: dto.specs,
      status: dto.status,
      categoryId: category.id,
      brandId: brand?.id ?? null,
      thumbnailUrl: dto.images[0]?.url ?? null,
    };
  }

  private async assertSkusFree({ variants }: SaveProductDto) {
    const owners = await prisma.productVariant.findMany({
      where: { sku: { in: variants.map((v) => v.sku) } },
      select: { sku: true, publicId: true },
    });
    const taken = owners.find((o) => variants.find((v) => v.sku === o.sku)?.id !== o.publicId);
    if (taken) throw AppError.conflict(`${Messages.SKU_EXISTS}: ${taken.sku}`);
  }
}

export const adminProductsService = new AdminProductsService();
