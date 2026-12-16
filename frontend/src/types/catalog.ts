export type Brand = {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  productCount: number;
};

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

export type ProductSort = "newest" | "price_asc" | "price_desc" | "discount";

/** GET /products */
export type ProductListParams = {
  category?: string;
  onSale?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
};

/** GET /home */
export type HomeData = {
  flashSale: ProductCard[];
  newArrivals: ProductCard[];
  sections: { category: { name: string; slug: string }; products: ProductCard[] }[];
};
