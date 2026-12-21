import type { z } from "zod";
import type {
  listProductsQuerySchema,
  listReviewsQuerySchema,
  PRODUCT_SORTS,
  similarProductsQuerySchema,
} from "./catalog.schema.js";

/** = z.infer của schema; các field lọc là optional để service tự gọi nội bộ (trang chủ) */
export type ListProductsQuery = Partial<
  Omit<z.infer<typeof listProductsQuerySchema>, "sort" | "page" | "limit">
> &
  Pick<z.infer<typeof listProductsQuerySchema>, "sort" | "page" | "limit">;
export type SimilarProductsQuery = z.infer<typeof similarProductsQuerySchema>;
export type ListReviewsQuery = z.infer<typeof listReviewsQuerySchema>;

/** null = không bán theo giá flash sale */
export type FlashSaleProgress = { soldCount: number; quantity: number };

type NameSlug = { name: string; slug: string };

export type ProductOption = {
  code: string;
  name: string;
  displayType: "SELECT" | "COLOR";
  values: { slug: string; value: string; colorHex: string | null }[];
};

export type ProductVariantItem = {
  id: string;
  sku: string;
  name: string;
  price: number;
  /** null = không giảm */
  salePrice: number | null;
  stock: number;
  flashSale: FlashSaleProgress | null;
  /** code thuộc tính → slug giá trị, vd { storage: "256gb", color: "den" } */
  options: Record<string, string>;
};

export type ProductDetail = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  /** HTML do admin nhập */
  description: string | null;
  specs: { label: string; value: string }[];
  images: { id: string; url: string; alt: string | null }[];
  brand: NameSlug | null;
  series: NameSlug | null;
  /** Từ danh mục gốc → danh mục của sản phẩm */
  categoryPath: NameSlug[];
  options: ProductOption[];
  variants: ProductVariantItem[];
  /** Variant gợi ý chọn sẵn: còn hàng, ưu tiên đang giảm rồi rẻ nhất */
  defaultVariantId: string;
  rating: {
    average: number;
    count: number;
    /** Số đánh giá theo sao: index 0 = 5 sao … index 4 = 1 sao */
    distribution: number[];
  };
  /** Tổng số lượng đã bán (đơn đã giao) */
  soldCount: number;
};

export type ReviewItem = {
  id: string;
  rating: number;
  content: string | null;
  createdAt: string;
  /** Tên đã che bớt: "Nguyễn V. A." */
  author: string;
  variantName: string;
};

export type FilterOption = { name: string; slug: string; count: number };

export type CategoryDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
  /** Từ danh mục gốc → danh mục hiện tại */
  path: NameSlug[];
  children: (NameSlug & { imageUrl: string | null; productCount: number })[];
  filters: {
    brands: FilterOption[];
    /** Dòng sản phẩm kèm ảnh đại diện (thumbnail sản phẩm mới nhất của dòng) */
    series: (FilterOption & { imageUrl: string | null })[];
    attributes: { code: string; name: string; values: FilterOption[] }[];
    priceRange: { min: number; max: number };
  };
};
export type ProductSort = (typeof PRODUCT_SORTS)[number];

/** Sản phẩm dạng thẻ (dùng cho trang chủ, danh sách) */
export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  brand: string | null;
  category: { name: string; slug: string };
  /** Giá niêm yết của phiên bản rẻ nhất */
  price: number;
  /** Giá khuyến mãi của phiên bản đó (null = không giảm) */
  salePrice: number | null;
  discountPercent: number;
  inStock: boolean;
  flashSale: FlashSaleProgress | null;
  variantCount: number;
  /** 2–3 thông số nổi bật: "A20 Pro · 6.3 inches · 256 GB" */
  highlights: string[];
  rating: { average: number; count: number };
};

export type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  productCount: number;
  children: CategoryNode[];
};

export type BrandItem = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  productCount: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
};

export type HomeSection = {
  category: { name: string; slug: string };
  products: ProductCard[];
};

export type HomeData = {
  flashSale: { name: string; endsAt: string; products: ProductCard[] } | null;
  newArrivals: ProductCard[];
  sections: HomeSection[];
};
