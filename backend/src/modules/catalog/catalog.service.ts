import { Prisma } from "@generated/prisma/client.js";
import { CLIENT_LOW_STOCK_THRESHOLD } from "@src/constants/commerce.js";
import { Messages } from "@src/constants/messages.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import {
  compareDefaultVariant,
  pricedVariantsSql,
  priceSelect,
  resolvePrice,
} from "@src/modules/pricing/variant-price.js";
import type {
  BrandItem,
  CategoryDetail,
  CategoryNode,
  HomeData,
  ListProductsQuery,
  ListReviewsQuery,
  Paginated,
  ProductCard,
  ProductDetail,
  ProductOption,
  ProductSort,
  ReviewItem,
  SimilarProductsQuery,
} from "./catalog.types.js";
import { toFulltextQuery } from "@src/utils/fulltext.js";

/** Thông số ưu tiên hiển thị trên thẻ sản phẩm (theo thứ tự) */
const HIGHLIGHT_LABELS = [
  "Chipset",
  "Chip",
  "Dòng CPU",
  "GPU",
  "Dòng GPU",
  "RAM",
  "Dung lượng",
  "Bộ nhớ trong",
  "Ổ cứng",
  "Card đồ họa",
  "Kích thước màn hình",
  "Độ phân giải",
  "Tần số quét",
  "Tấm nền",
  "Socket",
  "Loại RAM",
  "Bus",
  "Dung lượng bộ nhớ",
  "Loại bộ nhớ",
  "Công suất",
  "Chuẩn hiệu suất",
  "Kiểu thiết kế",
  "Kết nối",
  "Thời lượng pin",
  "Cảm biến",
  "Độ phân giải (DPI)",
  "Kiểu bàn phím",
  "Chuẩn Wi-Fi",
  "Loại case",
  "Loại tản nhiệt",
  "Loại máy ảnh",
  "Tốc độ đọc",
];

const SORT_SQL: Record<ProductSort, Prisma.Sql> = {
  relevance: Prisma.sql`relevance DESC, p.created_at DESC`,
  newest: Prisma.sql`p.created_at DESC`,
  popular: Prisma.sql`sold DESC, p.created_at DESC`,
  price_asc: Prisma.sql`final_price ASC`,
  price_desc: Prisma.sql`final_price DESC`,
  discount: Prisma.sql`discount DESC, p.created_at DESC`,
};

/** Số sản phẩm flash sale tối đa ở trang chủ */
const FLASH_SALE_LIMIT = 10;

type SpecItem = { label: string; value: string };

function pickHighlights(specs: unknown): string[] {
  if (!Array.isArray(specs)) return [];
  const byLabel = new Map((specs as SpecItem[]).map((s) => [s.label, s.value]));
  const out: string[] = [];
  for (const label of HIGHLIGHT_LABELS) {
    const raw = byLabel.get(label);
    if (!raw) continue;
    const value = raw.split("\n")[0]!.split(",")[0]!.trim();
    if (value.length > 0 && value.length <= 32 && !out.includes(value))
      out.push(value);
    if (out.length === 3) break;
  }
  return out;
}

/** "Nguyễn Văn An" → "Nguyễn V. A." — không lộ họ tên đầy đủ của người mua */
function maskName(fullName: string | null | undefined): string {
  const words = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];
  if (words.length === 0) return "Khách hàng";
  return [
    words[0],
    ...words.slice(1).map((w) => `${w.charAt(0).toUpperCase()}.`),
  ].join(" ");
}

class CatalogService {
  // ─── Thương hiệu ──────────────────────────────────────────────────────────

  /** Thương hiệu đang hoạt động và có ít nhất 1 sản phẩm đang bán, nhiều sản phẩm xếp trước */
  async getBrands(): Promise<BrandItem[]> {
    const brands = await prisma.brand.findMany({
      where: { isActive: true, products: { some: { status: "ACTIVE" } } },
      select: {
        publicId: true,
        name: true,
        slug: true,
        logoUrl: true,
        _count: { select: { products: { where: { status: "ACTIVE" } } } },
      },
      orderBy: [{ products: { _count: "desc" } }, { name: "asc" }],
    });
    return brands.map((b) => ({
      id: b.publicId,
      name: b.name,
      slug: b.slug,
      logoUrl: b.logoUrl,
      productCount: b._count.products,
    }));
  }

  // ─── Danh mục ─────────────────────────────────────────────────────────────

  async getCategoryTree(): Promise<CategoryNode[]> {
    const [categories, counts] = await Promise.all([
      prisma.category.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          publicId: true,
          name: true,
          slug: true,
          imageUrl: true,
          parentId: true,
        },
      }),
      prisma.product.groupBy({
        by: ["categoryId"],
        where: { status: "ACTIVE" },
        _count: true,
      }),
    ]);
    const countMap = new Map(counts.map((c) => [c.categoryId, c._count]));

    const toNode = (c: (typeof categories)[number]): CategoryNode => {
      const children = categories
        .filter((x) => x.parentId === c.id)
        .map(toNode);
      return {
        id: c.publicId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.imageUrl,
        productCount:
          (countMap.get(c.id) ?? 0) +
          children.reduce((sum, ch) => sum + ch.productCount, 0),
        children,
      };
    };
    return categories.filter((c) => c.parentId === null).map(toNode);
  }

  /** slug danh mục (cha hoặc con) → id của nó + toàn bộ danh mục con */
  private async resolveCategoryIds(slug: string) {
    const category = await prisma.category.findUnique({
      where: { slug },
      select: { id: true, children: { select: { id: true } } },
    });
    if (!category) throw AppError.notFound(Messages.CATEGORY_NOT_FOUND);
    return [category.id, ...category.children.map((c) => c.id)];
  }

  /** Điều kiện WHERE dùng chung cho danh sách sản phẩm (trừ giá/tồn kho, vốn tính sau GROUP BY) */
  private buildProductWhere(
    query: ListProductsQuery,
    categoryIds: number[] | null,
  ) {
    const conds: Prisma.Sql[] = [Prisma.sql`p.status = 'ACTIVE'`];
    if (query.q) {
      const fulltext = toFulltextQuery(query.q);
      conds.push(
        fulltext
          ? Prisma.sql`MATCH(p.name) AGAINST (${fulltext} IN BOOLEAN MODE)`
          : Prisma.sql`p.name LIKE ${`%${query.q}%`}`,
      );
    }
    if (categoryIds)
      conds.push(Prisma.sql`p.category_id IN (${Prisma.join(categoryIds)})`);
    if (query.brand?.length) {
      conds.push(
        Prisma.sql`p.brand_id IN (SELECT id FROM brands WHERE slug IN (${Prisma.join(query.brand)}))`,
      );
    }
    if (query.series?.length) {
      conds.push(
        Prisma.sql`p.series_id IN (SELECT id FROM product_series WHERE slug IN (${Prisma.join(query.series)}))`,
      );
    }
    // Cùng tiêu chí → OR (IN), khác tiêu chí → AND (mỗi tiêu chí 1 EXISTS)
    const byCode = new Map<string, string[]>();
    for (const pair of query.attrs ?? []) {
      const [code, slug] = pair.split(":") as [string, string];
      byCode.set(code, [...(byCode.get(code) ?? []), slug]);
    }
    for (const [code, slugs] of byCode) {
      conds.push(Prisma.sql`EXISTS (
        SELECT 1 FROM product_attribute_values pav
        JOIN attribute_values av ON av.id = pav.attribute_value_id
        JOIN attributes a ON a.id = av.attribute_id
        WHERE pav.product_id = p.id AND a.code = ${code} AND av.slug IN (${Prisma.join(slugs)}))`);
    }
    return Prisma.join(conds, " AND ");
  }

  // ─── Sản phẩm ─────────────────────────────────────────────────────────────

  /**
   * Lọc + sắp xếp bằng SQL thô (Prisma không orderBy được theo MIN giá của variant),
   * sau đó lấy chi tiết thẻ sản phẩm bằng Prisma theo danh sách id.
   */
  async listProducts(
    query: ListProductsQuery,
  ): Promise<Paginated<ProductCard>> {
    const { page, limit, sort, onSale, inStock, minPrice, maxPrice } = query;
    const categoryIds = query.category
      ? await this.resolveCategoryIds(query.category)
      : null;
    const where = this.buildProductWhere(query, categoryIds);

    const havingConds: Prisma.Sql[] = [];
    if (onSale)
      havingConds.push(
        Prisma.sql`MAX(v.stock > 0 AND v.sale_price IS NOT NULL AND v.sale_price < v.price) = 1`,
      );
    if (inStock) havingConds.push(Prisma.sql`MAX(v.stock > 0) = 1`);
    if (minPrice !== undefined)
      havingConds.push(
        Prisma.sql`MIN(COALESCE(v.sale_price, v.price)) >= ${minPrice}`,
      );
    if (maxPrice !== undefined)
      havingConds.push(
        Prisma.sql`MIN(COALESCE(v.sale_price, v.price)) <= ${maxPrice}`,
      );
    const having = havingConds.length
      ? Prisma.sql`HAVING ${Prisma.join(havingConds, " AND ")}`
      : Prisma.empty;

    // "Phổ biến" = tổng số lượng đã giao thành công; chỉ join khi cần để không làm chậm các kiểu sắp xếp khác
    const soldJoin =
      sort === "popular"
        ? Prisma.sql`LEFT JOIN (
            SELECT v2.product_id, SUM(oi.quantity) AS sold
            FROM order_items oi
            JOIN orders o ON o.id = oi.order_id AND o.status = 'DELIVERED'
            JOIN product_variants v2 ON v2.id = oi.variant_id
            GROUP BY v2.product_id
          ) s ON s.product_id = p.id`
        : Prisma.empty;
    const soldCol =
      sort === "popular" ? Prisma.sql`COALESCE(MAX(s.sold), 0)` : Prisma.sql`0`;

    // Điểm khớp từ khóa để xếp "liên quan nhất"; p.name phụ thuộc p.id nên MAX chỉ để hợp lệ với GROUP BY
    const fulltext = query.q ? toFulltextQuery(query.q) : null;
    const relevanceCol = fulltext
      ? Prisma.sql`MAX(MATCH(p.name) AGAINST (${fulltext} IN BOOLEAN MODE))`
      : Prisma.sql`0`;

    const base = Prisma.sql`
      SELECT p.id,
             MIN(COALESCE(v.sale_price, v.price)) AS final_price,
             MAX(CASE WHEN v.stock > 0 THEN (v.price - COALESCE(v.sale_price, v.price)) / v.price ELSE 0 END) AS discount,
             ${soldCol} AS sold,
             ${relevanceCol} AS relevance,
             p.created_at
      FROM products p
      JOIN ${pricedVariantsSql()} v ON v.product_id = p.id AND v.is_active = 1
      ${soldJoin}
      WHERE ${where}
      GROUP BY p.id, p.created_at
      ${having}`;

    const [rows, totalRows] = await Promise.all([
      // p.id làm khóa phụ: giá trùng nhau vẫn phân trang ổn định, không lặp/mất sản phẩm giữa các trang
      prisma.$queryRaw<
        { id: bigint | number }[]
      >`${base} ORDER BY ${SORT_SQL[sort]}, p.id DESC LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
      prisma.$queryRaw<
        { total: bigint }[]
      >`SELECT COUNT(*) AS total FROM (${base}) t`,
    ]);

    const total = Number(totalRows[0]?.total ?? 0);
    return {
      items: await this.getCards(rows.map((r) => Number(r.id))),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  /** Lấy thẻ sản phẩm theo đúng thứ tự id truyền vào */
  private async getCards(ids: number[]): Promise<ProductCard[]> {
    if (ids.length === 0) return [];
    const products = await prisma.product.findMany({
        where: { id: { in: ids } },
        select: {
          id: true,
          publicId: true,
          name: true,
          slug: true,
          thumbnailUrl: true,
          specs: true,
          ratingAvg: true,
          ratingCount: true,
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
          variants: {
            where: { isActive: true },
            select: { ...priceSelect(), stock: true },
          },
        },
      });
    const byId = new Map(products.map((p) => [p.id, p]));

    return ids.flatMap((id) => {
      const p = byId.get(id);
      if (!p || p.variants.length === 0) return [];
      const variants = p.variants
        .map((v) => ({ ...resolvePrice(v), stock: v.stock }))
        .sort(compareDefaultVariant);
      const { price, salePrice, flash } = variants[0]!;

      return [
        {
          id: p.publicId,
          name: p.name,
          slug: p.slug,
          thumbnailUrl: p.thumbnailUrl,
          brand: p.brand?.name ?? null,
          category: p.category,
          price,
          salePrice,
          discountPercent: salePrice
            ? Math.round(((price - salePrice) / price) * 100)
            : 0,
          inStock: variants.some((v) => v.stock > 0),
          flashSale: flash && {
            soldCount: flash.soldCount,
            quantity: flash.quantity,
          },
          variantCount: p.variants.length,
          highlights: pickHighlights(p.specs),
          rating: {
            average: Number(p.ratingAvg),
            count: p.ratingCount,
          },
        },
      ];
    });
  }

  // ─── Chi tiết sản phẩm ────────────────────────────────────────────────────

  async getProductDetail(slug: string): Promise<ProductDetail> {
    const p = await prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      select: {
        id: true,
        publicId: true,
        name: true,
        slug: true,
        shortDescription: true,
        description: true,
        specs: true,
        thumbnailUrl: true,
        brand: { select: { name: true, slug: true } },
        series: { select: { name: true, slug: true } },
        category: {
          select: {
            name: true,
            slug: true,
            parent: { select: { name: true, slug: true } },
          },
        },
        images: {
          orderBy: { sortOrder: "asc" },
          select: { publicId: true, url: true, alt: true },
        },
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: {
            publicId: true,
            sku: true,
            name: true,
            ...priceSelect(),
            stock: true,
            attributeValues: {
              select: {
                attributeValue: {
                  select: {
                    slug: true,
                    value: true,
                    colorHex: true,
                    sortOrder: true,
                    attribute: {
                      select: {
                        code: true,
                        name: true,
                        displayType: true,
                        sortOrder: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });
    if (!p || p.variants.length === 0)
      throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);

    const [ratingGroups, sold] = await Promise.all([
      prisma.review.groupBy({
        by: ["rating"],
        where: { productId: p.id, isHidden: false },
        _count: true,
      }),
      prisma.orderItem.aggregate({
        where: { variant: { productId: p.id }, order: { status: "DELIVERED" } },
        _sum: { quantity: true },
      }),
    ]);

    // Gom giá trị thuộc tính của mọi variant thành nhóm lựa chọn (Bộ nhớ, Màu sắc...)
    const optionMap = new Map<
      string,
      ProductOption & { order: number; seen: Map<string, number> }
    >();
    const variants = p.variants.map((v) => {
      const options: Record<string, string> = {};
      for (const { attributeValue: av } of v.attributeValues) {
        const { attribute: a } = av;
        options[a.code] = av.slug;
        let group = optionMap.get(a.code);
        if (!group) {
          group = {
            code: a.code,
            name: a.name,
            displayType: a.displayType,
            values: [],
            order: a.sortOrder,
            seen: new Map(),
          };
          optionMap.set(a.code, group);
        }
        if (!group.seen.has(av.slug)) {
          group.seen.set(av.slug, av.sortOrder);
          group.values.push({
            slug: av.slug,
            value: av.value,
            colorHex: av.colorHex,
          });
        }
      }
      return {
        id: v.publicId,
        sku: v.sku,
        name: v.name,
        ...resolvePrice(v),
        // Chỉ trả số lượng chính xác khi < 10; >= 10 giữ ở mức 10 để client chỉ hiện "Còn hàng"
        stock: Math.min(v.stock, CLIENT_LOW_STOCK_THRESHOLD),
        options,
      };
    });
    const options = [...optionMap.values()]
      .sort((a, b) => a.order - b.order)
      .map(({ order: _o, seen, ...group }) => ({
        ...group,
        values: group.values.sort(
          (a, b) => seen.get(a.slug)! - seen.get(b.slug)!,
        ),
      }));

    const defaultVariantId = [...variants].sort(compareDefaultVariant)[0]!.id;

    const distribution = [5, 4, 3, 2, 1].map(
      (star) => ratingGroups.find((g) => g.rating === star)?._count ?? 0,
    );
    const ratingCount = distribution.reduce((a, b) => a + b, 0);
    const ratingSum = distribution.reduce((sum, n, i) => sum + n * (5 - i), 0);

    const images = p.images.map((img) => ({
      id: img.publicId,
      url: img.url,
      alt: img.alt,
    }));
    if (images.length === 0 && p.thumbnailUrl)
      images.push({ id: p.publicId, url: p.thumbnailUrl, alt: p.name });

    return {
      id: p.publicId,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      description: p.description,
      specs: Array.isArray(p.specs)
        ? (p.specs as { label: string; value: string }[])
        : [],
      images,
      brand: p.brand,
      series: p.series,
      categoryPath: [
        ...(p.category.parent ? [p.category.parent] : []),
        { name: p.category.name, slug: p.category.slug },
      ],
      options,
      variants: variants.map(({ unitPrice: _unitPrice, flash, ...v }) => ({
        ...v,
        flashSale: flash && {
          soldCount: flash.soldCount,
          quantity: flash.quantity,
        },
      })),
      defaultVariantId,
      rating: {
        average: ratingCount ? Number((ratingSum / ratingCount).toFixed(1)) : 0,
        count: ratingCount,
        distribution,
      },
      soldCount: sold._sum.quantity ?? 0,
    };
  }

  /**
   * Sản phẩm tương tự: cùng nhóm danh mục (danh mục cha + các con), xếp hạng theo
   * còn hàng → cùng danh mục → cùng dòng → cùng hãng → giá gần nhất.
   */
  async getSimilarProducts(
    slug: string,
    { limit }: SimilarProductsQuery,
  ): Promise<ProductCard[]> {
    const p = await prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      select: {
        id: true,
        categoryId: true,
        brandId: true,
        seriesId: true,
        category: { select: { parentId: true } },
        variants: { where: { isActive: true }, select: priceSelect() },
      },
    });
    if (!p) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);

    const poolRoot = p.category.parentId ?? p.categoryId;
    const pool = await prisma.category.findMany({
      where: { OR: [{ id: poolRoot }, { parentId: poolRoot }] },
      select: { id: true },
    });
    const refPrice = Math.min(
      ...p.variants.map((v) => resolvePrice(v).unitPrice),
    );

    const rows = await prisma.$queryRaw<{ id: bigint | number }[]>`
      SELECT p.id
      FROM products p
      JOIN ${pricedVariantsSql()} v ON v.product_id = p.id AND v.is_active = 1
      WHERE p.status = 'ACTIVE' AND p.id <> ${p.id}
        AND p.category_id IN (${Prisma.join(pool.map((c) => c.id))})
      GROUP BY p.id, p.category_id, p.series_id, p.brand_id
      ORDER BY MAX(v.stock > 0) DESC,
               (p.category_id = ${p.categoryId}) DESC,
               (p.series_id = ${p.seriesId ?? 0}) DESC,
               (p.brand_id = ${p.brandId ?? 0}) DESC,
               ABS(MIN(COALESCE(v.sale_price, v.price)) - ${Number.isFinite(refPrice) ? refPrice : 0}) ASC,
               p.id DESC
      LIMIT ${limit}`;

    return this.getCards(rows.map((r) => Number(r.id)));
  }

  async listReviews(
    slug: string,
    { page, limit }: ListReviewsQuery,
  ): Promise<Paginated<ReviewItem>> {
    const product = await prisma.product.findFirst({
      where: { slug, status: "ACTIVE" },
      select: { id: true },
    });
    if (!product) throw AppError.notFound(Messages.PRODUCT_NOT_FOUND);

    const where = { productId: product.id, isHidden: false };
    const [reviews, total] = await Promise.all([
      prisma.review.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          publicId: true,
          rating: true,
          content: true,
          createdAt: true,
          user: { select: { profile: { select: { fullName: true } } } },
          orderItem: { select: { variantName: true } },
        },
      }),
      prisma.review.count({ where }),
    ]);

    return {
      items: reviews.map((r) => ({
        id: r.publicId,
        rating: r.rating,
        content: r.content,
        createdAt: r.createdAt.toISOString(),
        author: maskName(r.user.profile?.fullName),
        variantName: r.orderItem.variantName,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  // ─── Trang danh mục ───────────────────────────────────────────────────────

  async getCategoryDetail(slug: string): Promise<CategoryDetail> {
    const category = await prisma.category.findFirst({
      where: { slug, isActive: true },
      select: {
        id: true,
        publicId: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        parent: { select: { name: true, slug: true } },
        children: {
          where: { isActive: true },
          orderBy: { sortOrder: "asc" },
          select: { id: true, name: true, slug: true, imageUrl: true },
        },
      },
    });
    if (!category) throw AppError.notFound(Messages.CATEGORY_NOT_FOUND);

    const ids = [category.id, ...category.children.map((c) => c.id)];
    // Khớp điều kiện của listProducts (phải có ít nhất 1 variant đang bán) để số đếm ở bộ lọc = số kết quả thật
    const activeInScope = {
      status: "ACTIVE" as const,
      categoryId: { in: ids },
      variants: { some: { isActive: true } },
    };

    const [perCategory, brandGroups, seriesGroups, attrRows, priceRows] =
      await Promise.all([
        prisma.product.groupBy({
          by: ["categoryId"],
          where: activeInScope,
          _count: true,
        }),
        prisma.product.groupBy({
          by: ["brandId"],
          where: { ...activeInScope, brandId: { not: null } },
          _count: true,
        }),
        prisma.product.groupBy({
          by: ["seriesId"],
          where: { ...activeInScope, seriesId: { not: null } },
          _count: true,
        }),
        prisma.$queryRaw<
          {
            code: string;
            name: string;
            slug: string;
            value: string;
            cnt: bigint | number;
          }[]
        >`
        SELECT a.code, a.name, av.slug, av.value, COUNT(DISTINCT p.id) AS cnt
        FROM product_attribute_values pav
        JOIN products p ON p.id = pav.product_id
        JOIN attribute_values av ON av.id = pav.attribute_value_id
        JOIN attributes a ON a.id = av.attribute_id
        JOIN (
          SELECT attribute_id, MIN(sort_order) AS sort_order
          FROM category_attributes
          WHERE category_id IN (${Prisma.join(ids)}) AND is_filterable = 1
          GROUP BY attribute_id
        ) ca ON ca.attribute_id = a.id
        WHERE p.status = 'ACTIVE' AND p.category_id IN (${Prisma.join(ids)})
        GROUP BY a.id, a.code, a.name, ca.sort_order, av.id, av.slug, av.value, av.sort_order
        ORDER BY ca.sort_order, av.sort_order`,
        prisma.$queryRaw<{ min: unknown; max: unknown }[]>`
        SELECT MIN(fp) AS min, MAX(fp) AS max FROM (
          SELECT MIN(COALESCE(v.sale_price, v.price)) AS fp
          FROM products p
          JOIN ${pricedVariantsSql()} v ON v.product_id = p.id AND v.is_active = 1
          WHERE p.status = 'ACTIVE' AND p.category_id IN (${Prisma.join(ids)})
          GROUP BY p.id
        ) t`,
      ]);

    const brandIds = brandGroups.map((b) => b.brandId!);
    const seriesIds = seriesGroups.map((s) => s.seriesId!);
    const [brands, series, seriesThumbs] = await Promise.all([
      prisma.brand.findMany({
        where: { id: { in: brandIds }, isActive: true },
        select: { id: true, name: true, slug: true },
      }),
      prisma.productSeries.findMany({
        where: { id: { in: seriesIds }, isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      }),
      // Ảnh đại diện của dòng = thumbnail sản phẩm mới nhất trong dòng
      prisma.product.findMany({
        where: {
          ...activeInScope,
          seriesId: { in: seriesIds },
          thumbnailUrl: { not: null },
        },
        orderBy: { createdAt: "desc" },
        distinct: ["seriesId"],
        select: { seriesId: true, thumbnailUrl: true },
      }),
    ]);

    const countByCategory = new Map(
      perCategory.map((c) => [c.categoryId, c._count]),
    );
    const brandCount = new Map(brandGroups.map((b) => [b.brandId!, b._count]));
    const seriesCount = new Map(
      seriesGroups.map((s) => [s.seriesId!, s._count]),
    );
    const seriesThumb = new Map(
      seriesThumbs.map((s) => [s.seriesId!, s.thumbnailUrl]),
    );

    const attributes = new Map<
      string,
      CategoryDetail["filters"]["attributes"][number]
    >();
    for (const row of attrRows) {
      const group = attributes.get(row.code) ?? {
        code: row.code,
        name: row.name,
        values: [],
      };
      group.values.push({
        name: row.value,
        slug: row.slug,
        count: Number(row.cnt),
      });
      attributes.set(row.code, group);
    }

    return {
      id: category.publicId,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.imageUrl,
      productCount: [...countByCategory.values()].reduce((a, b) => a + b, 0),
      path: [
        ...(category.parent ? [category.parent] : []),
        { name: category.name, slug: category.slug },
      ],
      children: category.children
        .map((c) => ({
          name: c.name,
          slug: c.slug,
          imageUrl: c.imageUrl,
          productCount: countByCategory.get(c.id) ?? 0,
        }))
        .filter((c) => c.productCount > 0),
      filters: {
        brands: brands
          .map((b) => ({
            name: b.name,
            slug: b.slug,
            count: brandCount.get(b.id) ?? 0,
          }))
          .sort(
            (a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"),
          ),
        series: series.map((s) => ({
          name: s.name,
          slug: s.slug,
          count: seriesCount.get(s.id) ?? 0,
          imageUrl: seriesThumb.get(s.id) ?? null,
        })),
        attributes: [...attributes.values()],
        priceRange: {
          min: Number(priceRows[0]?.min ?? 0),
          max: Number(priceRows[0]?.max ?? 0),
        },
      },
    };
  }

  // ─── Trang chủ ────────────────────────────────────────────────────────────

  /** Đợt đang chạy, kết thúc sớm nhất. null = không có đợt nào, trang chủ ẩn khối này */
  private async getFlashSale(): Promise<HomeData["flashSale"]> {
    const now = new Date();
    const sale = await prisma.flashSale.findFirst({
      where: {
        isActive: true,
        startsAt: { lte: now },
        endsAt: { gt: now },
        items: { some: {} },
      },
      orderBy: { endsAt: "asc" },
      select: {
        name: true,
        endsAt: true,
        items: {
          where: { variant: { isActive: true, product: { status: "ACTIVE" } } },
          orderBy: { id: "asc" },
          select: { variant: { select: { productId: true } } },
        },
      },
    });
    if (!sale) return null;

    const productIds = [...new Set(sale.items.map((i) => i.variant.productId))];
    const products = (await this.getCards(productIds))
      .filter((p) => p.flashSale)
      .slice(0, FLASH_SALE_LIMIT);
    return products.length
      ? { name: sale.name, endsAt: sale.endsAt.toISOString(), products }
      : null;
  }

  /** Mô tả của đợt flash sale đang chạy, mới tạo nhất, cho thanh promo đầu trang */
  async getPromo(): Promise<{ text: string | null }> {
    const now = new Date();
    const sale = await prisma.flashSale.findFirst({
      where: { isActive: true, startsAt: { lte: now }, endsAt: { gt: now } },
      orderBy: { id: "desc" },
      select: { description: true },
    });
    return { text: sale?.description ?? null };
  }

  async getHomeData(): Promise<HomeData> {
    const parents = await prisma.category.findMany({
      where: { parentId: null, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { name: true, slug: true },
    });

    const [flashSale, newArrivals, ...sections] = await Promise.all([
      this.getFlashSale(),
      this.listProducts({ sort: "newest", page: 1, limit: 10 }),
      ...parents.map((c) =>
        this.listProducts({
          category: c.slug,
          sort: "discount",
          page: 1,
          limit: 10,
        }),
      ),
    ]);

    return {
      flashSale,
      newArrivals: newArrivals.items,
      sections: parents
        .map((category, i) => ({ category, products: sections[i]!.items }))
        .filter((s) => s.products.length > 0),
    };
  }
}

export const catalogService = new CatalogService();
