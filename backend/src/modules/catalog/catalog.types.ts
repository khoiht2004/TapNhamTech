import type { z } from "zod";
import type { listProductsQuerySchema, PRODUCT_SORTS } from "./catalog.schema.js";

export type ListProductsQuery = z.infer<typeof listProductsQuerySchema>;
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
  flashSale: ProductCard[];
  newArrivals: ProductCard[];
  sections: HomeSection[];
};
