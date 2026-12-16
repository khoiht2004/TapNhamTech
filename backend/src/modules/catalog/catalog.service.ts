import { Prisma } from "@generated/prisma/client.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import type {
  BrandItem,
  CategoryNode,
  HomeData,
  ListProductsQuery,
  Paginated,
  ProductCard,
  ProductSort,
} from "./catalog.types.js";

/** Thông số ưu tiên hiển thị trên thẻ sản phẩm (theo thứ tự) */
const HIGHLIGHT_LABELS = [
  "Chipset", "Chip", "Dòng CPU", "GPU", "Dòng GPU", "RAM", "Dung lượng", "Bộ nhớ trong", "Ổ cứng",
  "Card đồ họa", "Kích thước màn hình", "Độ phân giải", "Tần số quét", "Tấm nền", "Socket",
  "Loại RAM", "Bus", "Dung lượng bộ nhớ", "Loại bộ nhớ", "Công suất", "Chuẩn hiệu suất",
  "Kiểu thiết kế", "Kết nối", "Thời lượng pin", "Cảm biến", "Độ phân giải (DPI)", "Kiểu bàn phím",
  "Chuẩn Wi-Fi", "Loại case", "Loại tản nhiệt", "Loại máy ảnh", "Tốc độ đọc",
];

const SORT_SQL: Record<ProductSort, Prisma.Sql> = {
  newest: Prisma.sql`p.created_at DESC`,
  price_asc: Prisma.sql`final_price ASC`,
  price_desc: Prisma.sql`final_price DESC`,
  discount: Prisma.sql`discount DESC, p.created_at DESC`,
};

type SpecItem = { label: string; value: string };

function pickHighlights(specs: unknown): string[] {
  if (!Array.isArray(specs)) return [];
  const byLabel = new Map((specs as SpecItem[]).map((s) => [s.label, s.value]));
  const out: string[] = [];
  for (const label of HIGHLIGHT_LABELS) {
    const raw = byLabel.get(label);
    if (!raw) continue;
    const value = raw.split("\n")[0]!.split(",")[0]!.trim();
    if (value.length > 0 && value.length <= 32 && !out.includes(value)) out.push(value);
    if (out.length === 3) break;
  }
  return out;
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
        select: { id: true, publicId: true, name: true, slug: true, imageUrl: true, parentId: true },
      }),
      prisma.product.groupBy({ by: ["categoryId"], where: { status: "ACTIVE" }, _count: true }),
    ]);
    const countMap = new Map(counts.map((c) => [c.categoryId, c._count]));

    const toNode = (c: (typeof categories)[number]): CategoryNode => {
      const children = categories.filter((x) => x.parentId === c.id).map(toNode);
      return {
        id: c.publicId,
        name: c.name,
        slug: c.slug,
        imageUrl: c.imageUrl,
        productCount: (countMap.get(c.id) ?? 0) + children.reduce((sum, ch) => sum + ch.productCount, 0),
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
    if (!category) throw AppError.notFound("Không tìm thấy danh mục");
    return [category.id, ...category.children.map((c) => c.id)];
  }

  // ─── Sản phẩm ─────────────────────────────────────────────────────────────

  /**
   * Lọc + sắp xếp bằng SQL thô (Prisma không orderBy được theo MIN giá của variant),
   * sau đó lấy chi tiết thẻ sản phẩm bằng Prisma theo danh sách id.
   */
  async listProducts(query: ListProductsQuery): Promise<Paginated<ProductCard>> {
    const { page, limit, sort, onSale } = query;
    const categoryIds = query.category ? await this.resolveCategoryIds(query.category) : null;

    const where = Prisma.sql`p.status = 'ACTIVE'${
      categoryIds ? Prisma.sql` AND p.category_id IN (${Prisma.join(categoryIds)})` : Prisma.empty
    }`;
    const having = onSale
      ? Prisma.sql`HAVING MAX(v.stock > 0 AND v.sale_price IS NOT NULL AND v.sale_price < v.price) = 1`
      : Prisma.empty;

    const base = Prisma.sql`
      SELECT p.id,
             MIN(COALESCE(v.sale_price, v.price)) AS final_price,
             MAX(CASE WHEN v.stock > 0 THEN (v.price - COALESCE(v.sale_price, v.price)) / v.price ELSE 0 END) AS discount,
             p.created_at
      FROM products p
      JOIN product_variants v ON v.product_id = p.id AND v.is_active = 1
      WHERE ${where}
      GROUP BY p.id, p.created_at
      ${having}`;

    const [rows, totalRows] = await Promise.all([
      prisma.$queryRaw<{ id: bigint | number }[]>`${base} ORDER BY ${SORT_SQL[sort]} LIMIT ${limit} OFFSET ${(page - 1) * limit}`,
      prisma.$queryRaw<{ total: bigint }[]>`SELECT COUNT(*) AS total FROM (${base}) t`,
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
    const [products, ratings] = await Promise.all([
      prisma.product.findMany({
        where: { id: { in: ids } },
        select: {
          id: true,
          publicId: true,
          name: true,
          slug: true,
          thumbnailUrl: true,
          specs: true,
          brand: { select: { name: true } },
          category: { select: { name: true, slug: true } },
          variants: {
            where: { isActive: true },
            select: { price: true, salePrice: true, stock: true },
          },
        },
      }),
      prisma.review.groupBy({
        by: ["productId"],
        where: { productId: { in: ids }, isHidden: false },
        _avg: { rating: true },
        _count: true,
      }),
    ]);
    const ratingMap = new Map(ratings.map((r) => [r.productId, r]));
    const byId = new Map(products.map((p) => [p.id, p]));

    return ids.flatMap((id) => {
      const p = byId.get(id);
      if (!p || p.variants.length === 0) return [];
      // Phiên bản hiển thị (khớp với cách SQL tính discount): trong các bản còn hàng,
      // ưu tiên bản đang giảm giá, rồi tới bản rẻ nhất. Hết sạch hàng thì xét mọi bản.
      const finalOf = (v: (typeof p.variants)[number]) => Number(v.salePrice ?? v.price);
      const isOnSale = (v: (typeof p.variants)[number]) => v.salePrice !== null && Number(v.salePrice) < Number(v.price);
      const inStock = p.variants.filter((v) => v.stock > 0);
      const shown = [...(inStock.length ? inStock : p.variants)].sort(
        (a, b) => Number(isOnSale(b)) - Number(isOnSale(a)) || finalOf(a) - finalOf(b),
      )[0]!;
      const price = Number(shown.price);
      const salePrice = shown.salePrice !== null && Number(shown.salePrice) < price ? Number(shown.salePrice) : null;
      const rating = ratingMap.get(p.id);

      return [{
        id: p.publicId,
        name: p.name,
        slug: p.slug,
        thumbnailUrl: p.thumbnailUrl,
        brand: p.brand?.name ?? null,
        category: p.category,
        price,
        salePrice,
        discountPercent: salePrice ? Math.round(((price - salePrice) / price) * 100) : 0,
        inStock: inStock.length > 0,
        variantCount: p.variants.length,
        highlights: pickHighlights(p.specs),
        rating: { average: Number((rating?._avg.rating ?? 0).toFixed(1)), count: rating?._count ?? 0 },
      }];
    });
  }

  // ─── Trang chủ ────────────────────────────────────────────────────────────

  async getHomeData(): Promise<HomeData> {
    const parents = await prisma.category.findMany({
      where: { parentId: null, isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { name: true, slug: true },
    });

    const [flashSale, newArrivals, ...sections] = await Promise.all([
      this.listProducts({ onSale: true, sort: "discount", page: 1, limit: 10 }),
      this.listProducts({ sort: "newest", page: 1, limit: 10 }),
      ...parents.map((c) => this.listProducts({ category: c.slug, sort: "discount", page: 1, limit: 10 })),
    ]);

    return {
      flashSale: flashSale.items,
      newArrivals: newArrivals.items,
      sections: parents
        .map((category, i) => ({ category, products: sections[i]!.items }))
        .filter((s) => s.products.length > 0),
    };
  }
}

export const catalogService = new CatalogService();
