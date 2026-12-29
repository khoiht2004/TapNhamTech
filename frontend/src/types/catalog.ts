export type Brand = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  productCount: number;
};

/** Số suất đã bán của giá flash sale đang áp dụng */
export type FlashSaleProgress = { soldCount: number; quantity: number };

export type ProductCard = {
  id: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  brand: string | null;
  category: { name: string; slug: string };
  price: number;
  salePrice: number | null;
  discountPercent: number;
  inStock: boolean;
  variantCount: number;
  highlights: string[];
  rating: { average: number; count: number };
  /** null = không bán theo giá flash sale */
  flashSale: FlashSaleProgress | null;
};

export type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  productCount: number;
  children: CategoryNode[];
};

export type Pagination = { page: number; limit: number; total: number; totalPages: number };

export type Paginated<T> = { items: T[]; pagination: Pagination };

/** relevance = theo độ khớp từ khóa, chỉ dùng khi có q */
export type ProductSort =
  "relevance" | "newest" | "popular" | "price_asc" | "price_desc" | "discount";

/** GET /products — các field danh sách gửi lên dạng "a,b,c" */
export type ProductListParams = {
  /** Từ khóa tìm theo tên, từ 2 ký tự */
  q?: string;
  category?: string;
  /** slug thương hiệu, cách nhau dấu phẩy */
  brand?: string;
  /** slug dòng sản phẩm, cách nhau dấu phẩy */
  series?: string;
  /** "code:slug,code:slug" */
  attrs?: string;
  inStock?: boolean;
  onSale?: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

type NameSlug = { name: string; slug: string };

export type ProductOption = {
  code: string;
  name: string;
  displayType: "SELECT" | "COLOR";
  values: { slug: string; value: string; colorHex: string | null }[];
};

export type ProductVariant = {
  id: string;
  sku: string;
  name: string;
  price: number;
  salePrice: number | null;
  stock: number;
  flashSale: FlashSaleProgress | null;
  /** code thuộc tính → slug giá trị */
  options: Record<string, string>;
};

/** GET /products/:slug */
export type ProductDetail = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  /** HTML */
  description: string | null;
  specs: { label: string; value: string }[];
  images: { id: string; url: string; alt: string | null }[];
  brand: NameSlug | null;
  series: NameSlug | null;
  categoryPath: NameSlug[];
  options: ProductOption[];
  variants: ProductVariant[];
  defaultVariantId: string;
  rating: { average: number; count: number; distribution: number[] };
  soldCount: number;
};

/** GET /products/:slug/reviews */
export type ProductReview = {
  id: string;
  rating: number;
  content: string | null;
  createdAt: string;
  author: string;
  variantName: string;
};

export type FilterOption = { name: string; slug: string; count: number };

/** GET /categories/:slug */
export type CategoryDetail = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  productCount: number;
  path: NameSlug[];
  children: (NameSlug & { imageUrl: string | null; productCount: number })[];
  filters: {
    brands: FilterOption[];
    series: (FilterOption & { imageUrl: string | null })[];
    attributes: { code: string; name: string; values: FilterOption[] }[];
    priceRange: { min: number; max: number };
  };
};

/** GET /home */
export type HomeData = {
  /** null = không có đợt nào đang chạy */
  flashSale: { name: string; endsAt: string; products: ProductCard[] } | null;
  newArrivals: ProductCard[];
  sections: { category: { name: string; slug: string }; products: ProductCard[] }[];
};
