import type { Prisma } from "@generated/prisma/client.js";
import type { AuthUser } from "@src/types/auth.js";
import { audit, diff } from "@src/modules/audit/audit.js";
import { notificationService } from "@src/modules/notification/notification.service.js";
import { LOW_STOCK_THRESHOLD, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { destroyImages } from "@src/lib/cloudinary.js";
import { prisma } from "@src/lib/prisma.js";
import { recordStock } from "@src/modules/inventory/stock-movement.js";
import {
  priceSelect,
  resolvePrice,
} from "@src/modules/pricing/variant-price.js";
import { toFulltextQuery } from "@src/utils/fulltext.js";
import { uniqueSlug } from "@src/utils/slug.js";
import { toPagination } from "../admin.schema.js";
import type {
  AdjustStockDto,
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

const toSpecs = (specs: Prisma.JsonValue) =>
  Array.isArray(specs) ? (specs as SpecItem[]) : [];

/** Mô tả gõ chữ thường (không có thẻ HTML) → chia đoạn bằng thẻ <p> để trang bán hàng xuống dòng đúng */
function toHtml(text: string) {
  if (!text || /<[a-z][\s\S]*>/i.test(text)) return text || null;
  const escaped = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return escaped
    .split(/\n{2,}/)
    .map((p) => `<p>${p.trim().replace(/\n/g, "<br>")}</p>`)
    .join("");
}

class AdminProductsService {
  async list({
    search,
    status,
    category,
    brand,
    store,
    stock,
    page,
    limit,
  }: ListAdminProductsQuery) {
    const storeStockWhere: Prisma.ProductWhereInput | null =
      store && stock
        ? stock === "out"
          ? {
              variants: {
                none: {
                  isActive: true,
                  inventories: {
                    some: { store: { publicId: store }, stock: { gt: 0 } },
                  },
                },
              },
            }
          : {
              AND: [
                {
                  variants: {
                    some: {
                      isActive: true,
                      inventories: {
                        some: { store: { publicId: store }, stock: { gt: 0 } },
                      },
                    },
                  },
                },
                {
                  variants: {
                    some: {
                      isActive: true,
                      inventories: {
                        some: {
                          store: { publicId: store },
                          stock: { lte: LOW_STOCK_THRESHOLD },
                        },
                      },
                    },
                  },
                },
              ],
            }
        : stock
          ? stockFilter[stock]
          : null;

    const where: Prisma.ProductWhereInput = {
      AND: [
        ...(search ? [await this.searchWhere(search)] : []),
        ...(storeStockWhere ? [storeStockWhere] : []),
      ],
      ...(status !== "all" && { status }),
      ...(category && {
        category: {
          OR: [{ publicId: category }, { parent: { publicId: category } }],
        },
      }),
      ...(brand && { brand: { publicId: brand } }),
    };
    const [products, total, activeStores] = await Promise.all([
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
            select: {
              ...priceSelect(),
              sku: true,
              isActive: true,
              stock: true,
              inventories: {
                select: { stock: true, store: { select: { publicId: true } } },
              },
            },
          },
        },
      }),
      prisma.product.count({ where }),
      prisma.store.findMany({
        where: { isActive: true },
        orderBy: { id: "asc" },
        select: { publicId: true, name: true },
      }),
    ]);

    return {
      items: products.map(({ publicId, category: c, variants, ...p }) => {
        const selling = variants.filter((v) => v.isActive);
        const prices = (selling.length ? selling : variants).map(
          (v) => resolvePrice(v).unitPrice,
        );
        const storeStocks = activeStores.map((s) => ({
          storeId: s.publicId,
          storeName: s.name,
          stock: selling.reduce(
            (sum, v) =>
              sum +
              (v.inventories.find((inv) => inv.store.publicId === s.publicId)
                ?.stock ?? 0),
            0,
          ),
        }));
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
          storeStocks,
        };
      }),
      pagination: toPagination(page, limit, total),
    };
  }

  async detail(publicId: string) {
    const [product, activeStores] = await Promise.all([
      prisma.product.findUnique({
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
          images: {
            orderBy: { sortOrder: "asc" },
            select: { publicId: true, url: true },
          },
          variants: {
            orderBy: { sortOrder: "asc" },
            select: {
              publicId: true,
              sku: true,
              name: true,
              price: true,
              salePrice: true,
              stock: true,
              isActive: true,
              inventories: {
                select: { stock: true, store: { select: { publicId: true } } },
              },
            },
          },
        },
      }),
      prisma.store.findMany({
        where: { isActive: true },
        orderBy: { id: "asc" },
        select: { publicId: true, name: true },
      }),
    ]);
    if (!product) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);

    const {
      publicId: id,
      category,
      brand,
      images,
      variants,
      specs,
      ...rest
    } = product;
    return {
      id,
      ...rest,
      categoryId: category.publicId,
      brandId: brand?.publicId ?? null,
      specs: toSpecs(specs),
      images: images.map((i) => ({ id: i.publicId, url: i.url })),
      variants: variants.map(
        ({ publicId: variantId, price, salePrice, inventories, ...v }) => ({
          id: variantId,
          ...v,
          price: Number(price),
          salePrice: salePrice === null ? null : Number(salePrice),
          inventories: activeStores.map((s) => ({
            storeId: s.publicId,
            storeName: s.name,
            stock:
              inventories.find((inv) => inv.store.publicId === s.publicId)
                ?.stock ?? 0,
          })),
        }),
      ),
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
    return {
      OR: [nameMatch, { variants: { some: { sku: { contains: search } } } }],
    };
  }

  /** Lịch sử kho của 1 sản phẩm, mới nhất trước */
  async listStockMovements(
    publicId: string,
    { variant, page, limit }: ListStockMovementsQuery,
  ) {
    const product = await prisma.product.findUnique({
      where: { publicId },
      select: { id: true },
    });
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
          store: { select: { publicId: true, name: true } },
          order: { select: { publicId: true, code: true } },
          user: {
            select: { email: true, profile: { select: { fullName: true } } },
          },
        },
      }),
      prisma.stockMovement.count({ where }),
    ]);
    return {
      items: rows.map(
        ({ publicId: id, variant: v, store, order, user, ...m }) => ({
          id,
          ...m,
          variant: { id: v.publicId, sku: v.sku, name: v.name },
          store: store && { id: store.publicId, name: store.name },
          order: order && { id: order.publicId, code: order.code },
          actor: user && (user.profile?.fullName ?? user.email),
        }),
      ),
      pagination: toPagination(page, limit, total),
    };
  }

  async create(actor: AuthUser, dto: SaveProductDto) {
    const actorId = actor.id;
    const data = await this.toProductData(dto);
    await this.assertSkusFree(dto);
    const storeMap = await this.loadStoreMap();
    this.assertStockScope(actor, this.stockChangesOf(dto, storeMap));
    const slug = await uniqueSlug(
      dto.name,
      280,
      async (s) => (await prisma.product.count({ where: { slug: s } })) > 0,
    );
    const publicId = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          ...data,
          slug,
          images: {
            create: dto.images.map(({ url }, sortOrder) => ({
              url,
              alt: dto.name,
              sortOrder,
            })),
          },
          variants: {
            create: dto.variants.map(
              (
                {
                  id: _id,
                  loadedStock: _loadedStock,
                  inventories,
                  stock,
                  ...v
                },
                sortOrder,
              ) => {
                const totalStock = inventories
                  ? inventories.reduce((sum, i) => sum + i.stock, 0)
                  : (stock ?? 0);
                return { ...v, stock: totalStock, sortOrder };
              },
            ),
          },
        },
        select: {
          publicId: true,
          variants: {
            orderBy: { sortOrder: "asc" },
            select: { id: true, stock: true },
          },
        },
      });
      for (const [
        idx,
        { id: variantId, stock },
      ] of product.variants.entries()) {
        const invInput = dto.variants[idx]?.inventories;
        if (invInput?.length) {
          for (const inv of invInput) {
            const storeId = storeMap.get(inv.storeId);
            if (!storeId) throw AppError.badRequest(Messages.STORE_NOT_FOUND);
            await tx.storeInventory.create({
              data: { storeId, variantId, stock: inv.stock },
            });
            await recordStock(tx, {
              variantId,
              storeId,
              change: inv.stock,
              reason: "INITIAL",
              userId: actorId,
            });
          }
        } else {
          const firstStoreId = [...storeMap.values()][0];
          if (firstStoreId)
            await tx.storeInventory.create({
              data: { storeId: firstStoreId, variantId, stock },
            });
          await recordStock(tx, {
            variantId,
            storeId: firstStoreId,
            change: stock,
            reason: "INITIAL",
            userId: actorId,
          });
        }
      }
      await audit(tx, {
        actorId,
        action: "product.created",
        entityType: "product",
        entityId: product.publicId,
        summary: `Tạo sản phẩm ${dto.name}`,
      });
      return product.publicId;
    });
    return this.detail(publicId);
  }

  /** Phiên bản cũ không gửi lên thì giữ nguyên: chỉ ẩn bằng isActive, không xóa */
  async update(actor: AuthUser, publicId: string, dto: SaveProductDto) {
    const actorId = actor.id;
    const current = await prisma.product.findUnique({
      where: { publicId },
      select: {
        id: true,
        name: true,
        status: true,
        variants: { select: { id: true, publicId: true } },
      },
    });
    if (!current) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
    const data = await this.toProductData(dto);
    await this.assertSkusFree(dto);
    const storeMap = await this.loadStoreMap();
    this.assertStockScope(actor, this.stockChangesOf(dto, storeMap));
    const variantIds = new Map(current.variants.map((v) => [v.publicId, v.id]));

    const removedUrls = await prisma.$transaction(
      async (tx) => {
        await tx.product.update({ where: { id: current.id }, data });

        // Giữ dòng ảnh cũ (có thể đang gắn với 1 phiên bản), chỉ xóa ảnh đã bỏ
        const keptIds = dto.images.flatMap((i) => (i.id ? [i.id] : []));
        const removedWhere = {
          productId: current.id,
          publicId: { notIn: keptIds },
        };
        const removed = await tx.productImage.findMany({
          where: removedWhere,
          select: { url: true },
        });
        await tx.productImage.deleteMany({ where: removedWhere });
        for (const [sortOrder, { id, url }] of dto.images.entries()) {
          if (id) {
            await tx.productImage.updateMany({
              where: { publicId: id, productId: current.id },
              data: { sortOrder },
            });
          } else {
            await tx.productImage.create({
              data: { productId: current.id, url, alt: dto.name, sortOrder },
            });
          }
        }

        for (const [
          sortOrder,
          { id, stock, loadedStock, inventories, ...variant },
        ] of dto.variants.entries()) {
          if (!id) {
            const totalStock = inventories
              ? inventories.reduce((sum, i) => sum + i.stock, 0)
              : (stock ?? 0);
            const { id: variantId } = await tx.productVariant.create({
              data: {
                ...variant,
                stock: totalStock,
                sortOrder,
                productId: current.id,
              },
              select: { id: true },
            });
            if (inventories?.length) {
              for (const inv of inventories) {
                const storeId = storeMap.get(inv.storeId);
                if (!storeId)
                  throw AppError.badRequest(Messages.STORE_NOT_FOUND);
                await tx.storeInventory.create({
                  data: { storeId, variantId, stock: inv.stock },
                });
                await recordStock(tx, {
                  variantId,
                  storeId,
                  change: inv.stock,
                  reason: "INITIAL",
                  userId: actorId,
                  note: dto.stockNote,
                });
              }
            } else {
              const firstStoreId = [...storeMap.values()][0];
              if (firstStoreId)
                await tx.storeInventory.create({
                  data: { storeId: firstStoreId, variantId, stock: totalStock },
                });
              await recordStock(tx, {
                variantId,
                storeId: firstStoreId,
                change: totalStock,
                reason: "INITIAL",
                userId: actorId,
                note: dto.stockNote,
              });
            }
            continue;
          }
          const variantId = variantIds.get(id);
          if (!variantId) throw AppError.notFound(Messages.VARIANT_NOT_FOUND);

          if (inventories?.length) {
            const changes = inventories.map((inv) => {
              const storeId = storeMap.get(inv.storeId);
              if (!storeId) throw AppError.badRequest(Messages.STORE_NOT_FOUND);
              return { storeId, change: inv.stock - inv.loadedStock };
            });
            await this.applyStoreChanges(
              tx,
              variantId,
              changes,
              { ...variant, sortOrder },
              actorId,
              dto.stockNote,
            );
          } else {
            const change = (stock ?? 0) - loadedStock;
            const { count } = await tx.productVariant.updateMany({
              where: {
                id: variantId,
                ...(change < 0 && { stock: { gte: -change } }),
              },
              data: { ...variant, sortOrder, stock: { increment: change } },
            });
            if (count === 0) throw AppError.conflict(Messages.STOCK_INVALID);
            // Body kiểu cũ (chỉ có stock): áp chênh lệch vào chi nhánh đầu tiên để tổng kho chi nhánh luôn khớp
            const firstStoreId = [...storeMap.values()][0];
            if (firstStoreId && change !== 0) {
              const { count: invCount } = await tx.storeInventory.updateMany({
                where: {
                  storeId: firstStoreId,
                  variantId,
                  ...(change < 0 && { stock: { gte: -change } }),
                },
                data: { stock: { increment: change } },
              });
              if (invCount === 0) {
                if (change < 0) throw AppError.conflict(Messages.STOCK_INVALID);
                await tx.storeInventory.create({
                  data: { storeId: firstStoreId, variantId, stock: change },
                });
              }
            }
            await recordStock(tx, {
              variantId,
              storeId: firstStoreId,
              change,
              reason: "ADMIN_ADJUST",
              userId: actorId,
              note: dto.stockNote,
            });
          }
        }
        await audit(tx, {
          actorId,
          action: "product.updated",
          entityType: "product",
          entityId: publicId,
          summary: `Sửa sản phẩm ${dto.name}`,
          changes: diff(current, { name: dto.name, status: dto.status }, [
            "name",
            "status",
          ]),
        });
        return removed.map((i) => i.url);
      },
      { timeout: 15_000 },
    );
    destroyImages(removedUrls);
    // Sửa tồn kho có thể làm phiên bản xuống dưới ngưỡng
    const variants = await prisma.productVariant.findMany({
      where: { productId: current.id },
      select: { id: true },
    });
    await notificationService.lowStock(
      prisma,
      variants.map((v) => v.id),
    );
    return this.detail(publicId);
  }

  /** Chỉ đổi tồn kho từng chi nhánh, không đụng thông tin sản phẩm */
  async adjustStock(actor: AuthUser, publicId: string, dto: AdjustStockDto) {
    const current = await prisma.product.findUnique({
      where: { publicId },
      select: {
        id: true,
        name: true,
        variants: { select: { id: true, publicId: true } },
      },
    });
    if (!current) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
    const storeMap = await this.loadStoreMap();
    const variantIds = new Map(current.variants.map((v) => [v.publicId, v.id]));
    const lines = dto.variants.map((v) => {
      const variantId = variantIds.get(v.id);
      if (!variantId) throw AppError.notFound(Messages.VARIANT_NOT_FOUND);
      const changes = v.inventories.map((inv) => {
        const storeId = storeMap.get(inv.storeId);
        if (!storeId) throw AppError.badRequest(Messages.STORE_NOT_FOUND);
        return {
          storeId,
          storePublicId: inv.storeId,
          change: inv.stock - inv.loadedStock,
        };
      });
      return { variantId, changes };
    });
    this.assertStockScope(
      actor,
      lines.flatMap((l) => l.changes),
    );
    // Cùng thứ tự khóa với đơn hàng (variantId tăng dần) để tránh deadlock
    lines.sort((a, b) => a.variantId - b.variantId);
    await prisma.$transaction(async (tx) => {
      for (const { variantId, changes } of lines) {
        await this.applyStoreChanges(
          tx,
          variantId,
          changes,
          {},
          actor.id,
          dto.stockNote,
        );
      }
      await audit(tx, {
        actorId: actor.id,
        action: "product.stock_adjusted",
        entityType: "product",
        entityId: publicId,
        summary: `Sửa tồn kho ${current.name}`,
      });
    });
    await notificationService.lowStock(
      prisma,
      lines.map((l) => l.variantId),
    );
    return this.detail(publicId);
  }

  async setStatus(publicId: string, { status }: SetProductStatusDto) {
    const before = await prisma.product.findUnique({
      where: { publicId },
      select: { name: true, status: true },
    });
    if (!before) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);
    await prisma.product.update({ where: { publicId }, data: { status } });
    if (before.status !== status) {
      await audit(prisma, {
        action:
          status === "HIDDEN" ? "product.hidden" : "product.status_changed",
        entityType: "product",
        entityId: publicId,
        summary: `${before.name}: ${before.status} → ${status}`,
        changes: { status: [before.status, status] },
      });
    }
  }

  /** Tên thông số các sản phẩm cùng danh mục đang dùng, theo thứ tự thường gặp trên trang bán hàng */
  async listSpecLabels(category: string) {
    const products = await prisma.product.findMany({
      where: {
        category: {
          OR: [{ publicId: category }, { parent: { publicId: category } }],
        },
      },
      orderBy: { id: "desc" },
      take: SPEC_SAMPLE_SIZE,
      select: { specs: true },
    });
    const lists = products
      .map((p) => toSpecs(p.specs))
      .filter((specs) => specs.length > 0);
    const stats = new Map<string, { count: number; positions: number }>();
    for (const specs of lists) {
      specs.forEach(({ label }, position) => {
        const { count, positions } = stats.get(label) ?? {
          count: 0,
          positions: 0,
        };
        stats.set(label, { count: count + 1, positions: positions + position });
      });
    }
    return [...stats]
      .sort(([, a], [, b]) => a.positions / a.count - b.positions / b.count)
      .map(([label, { count }]) => ({
        label,
        isCommon: count * 2 >= lists.length,
      }));
  }

  /** Tra cứu nhanh cho nhân viên tại quầy: tìm theo tên, SKU, ID, slug, phiên bản và hiện tồn kho từng chi nhánh */
  async quickLookup(q: string) {
    const [variants, activeStores] = await Promise.all([
      prisma.productVariant.findMany({
        where: {
          OR: [
            { sku: { contains: q } },
            { publicId: { equals: q } },
            { name: { contains: q } },
            { product: { publicId: { equals: q } } },
            { product: { slug: { contains: q } } },
            { product: { name: { contains: q } } },
          ],
        },
        orderBy: [
          { isActive: "desc" },
          { productId: "desc" },
          { sortOrder: "asc" },
        ],
        take: VARIANT_SEARCH_LIMIT,
        select: {
          publicId: true,
          sku: true,
          name: true,
          price: true,
          salePrice: true,
          stock: true,
          isActive: true,
          inventories: {
            select: { stock: true, store: { select: { publicId: true } } },
          },
          product: {
            select: {
              publicId: true,
              name: true,
              slug: true,
              status: true,
              thumbnailUrl: true,
              category: { select: { name: true } },
              brand: { select: { name: true } },
            },
          },
        },
      }),
      prisma.store.findMany({
        where: { isActive: true },
        orderBy: { id: "asc" },
        select: { publicId: true, name: true },
      }),
    ]);

    const normalized = q.toLowerCase();
    return variants
      .map(({ publicId, price, salePrice, inventories, product, ...v }) => ({
        id: publicId,
        ...v,
        price: Number(price),
        salePrice: salePrice === null ? null : Number(salePrice),
        sellingPrice: Number(salePrice ?? price),
        product: {
          id: product.publicId,
          name: product.name,
          slug: product.slug,
          status: product.status,
          thumbnailUrl: product.thumbnailUrl,
          category: product.category.name,
          brand: product.brand?.name ?? null,
        },
        inventories: activeStores.map((s) => ({
          storeId: s.publicId,
          storeName: s.name,
          stock:
            inventories.find((inv) => inv.store.publicId === s.publicId)
              ?.stock ?? 0,
        })),
      }))
      .sort((a, b) => {
        // Ưu tiên khớp chính xác SKU / ID lên đầu
        const aExact =
          a.sku.toLowerCase() === normalized ||
          a.id.toLowerCase() === normalized ||
          a.product.id.toLowerCase() === normalized;
        const bExact =
          b.sku.toLowerCase() === normalized ||
          b.id.toLowerCase() === normalized ||
          b.product.id.toLowerCase() === normalized;
        return Number(bExact) - Number(aExact);
      });
  }

  /** Ô chọn sản phẩm của flash sale: chỉ phiên bản đang bán */
  async searchVariants(search: string) {
    const variants = await prisma.productVariant.findMany({
      where: {
        isActive: true,
        product: { status: "ACTIVE" },
        OR: [
          { sku: { contains: search } },
          { product: { name: { contains: search } } },
        ],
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

  /**
   * Khóa product_variants trước rồi mới tới store_inventories: cùng thứ tự với hủy/hoàn đơn
   * (release-order), tránh deadlock khi admin lưu đúng lúc có đơn bị hủy
   */
  private async applyStoreChanges(
    tx: Prisma.TransactionClient,
    variantId: number,
    changes: { storeId: number; change: number }[],
    variantData: Prisma.ProductVariantUpdateManyMutationInput,
    actorId: number,
    note?: string,
  ) {
    const totalChange = changes.reduce((sum, c) => sum + c.change, 0);
    const { count } = await tx.productVariant.updateMany({
      where: {
        id: variantId,
        ...(totalChange < 0 && { stock: { gte: -totalChange } }),
      },
      data: { ...variantData, stock: { increment: totalChange } },
    });
    if (count === 0) throw AppError.conflict(Messages.STOCK_INVALID);
    for (const { storeId, change } of changes) {
      if (change === 0) continue;
      const { count: invCount } = await tx.storeInventory.updateMany({
        where: {
          storeId,
          variantId,
          ...(change < 0 && { stock: { gte: -change } }),
        },
        data: { stock: { increment: change } },
      });
      if (invCount === 0) {
        if (change < 0) throw AppError.conflict(Messages.STOCK_INVALID);
        await tx.storeInventory.create({
          data: { storeId, variantId, stock: change },
        });
      }
    }
    for (const { storeId, change } of changes) {
      if (change === 0) continue;
      await recordStock(tx, {
        variantId,
        storeId,
        change,
        reason: "ADMIN_ADJUST",
        userId: actorId,
        note,
      });
    }
  }

  /** Tồn kho từng chi nhánh mà body này sẽ thay đổi (body kiểu cũ: dồn vào chi nhánh đầu tiên) */
  private stockChangesOf(dto: SaveProductDto, storeMap: Map<string, number>) {
    const firstStore = [...storeMap.keys()][0];
    return dto.variants.flatMap((v) =>
      v.inventories?.length
        ? v.inventories.map((inv) => ({
            storePublicId: inv.storeId,
            change: v.id ? inv.stock - inv.loadedStock : inv.stock,
          }))
        : [
            {
              storePublicId: firstStore,
              change: (v.stock ?? 0) - (v.id ? v.loadedStock : 0),
            },
          ],
    );
  }

  private assertStockScope(
    actor: AuthUser,
    changes: { storePublicId?: string; change: number }[],
  ) {
    const touched = changes.filter((c) => c.change !== 0);
    if (touched.length === 0) return;
    if (!actor.permissions.includes("stock.adjust"))
      throw AppError.forbidden(Messages.STOCK_ADJUST_FORBIDDEN);
    if (actor.permissions.includes("stock.all_stores")) return;
    const own = new Set(actor.stores.map((s) => s.publicId));
    if (touched.some((c) => !c.storePublicId || !own.has(c.storePublicId))) {
      throw AppError.forbidden(Messages.STOCK_STORE_FORBIDDEN);
    }
  }

  private async loadStoreMap() {
    const stores = await prisma.store.findMany({
      where: { isActive: true },
      orderBy: { id: "asc" },
      select: { id: true, publicId: true },
    });
    return new Map(stores.map((s) => [s.publicId, s.id]));
  }

  private async toProductData(dto: SaveProductDto) {
    const [category, brand] = await Promise.all([
      prisma.category.findUnique({
        where: { publicId: dto.categoryId },
        select: { id: true },
      }),
      dto.brandId
        ? prisma.brand.findUnique({
            where: { publicId: dto.brandId },
            select: { id: true },
          })
        : null,
    ]);
    if (!category) throw AppError.badRequest(Messages.CATEGORY_NOT_FOUND);
    if (dto.brandId && !brand)
      throw AppError.badRequest(Messages.BRAND_NOT_FOUND);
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
    const taken = owners.find(
      (o) => variants.find((v) => v.sku === o.sku)?.id !== o.publicId,
    );
    if (taken) throw AppError.conflict(`${Messages.SKU_EXISTS}: ${taken.sku}`);
  }
}

export const adminProductsService = new AdminProductsService();
