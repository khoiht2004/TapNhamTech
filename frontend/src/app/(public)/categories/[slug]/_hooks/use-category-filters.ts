import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import type { ProductListParams, ProductSort } from "@/types";

const SORTS: ProductSort[] = ["popular", "discount", "price_asc", "price_desc", "newest"];
export const DEFAULT_SORT: ProductSort = "popular";

export type CategoryFilters = {
  brand: string[];
  series: string[];
  /** "code:slug" */
  attrs: string[];
  inStock: boolean;
  minPrice?: number;
  maxPrice?: number;
  sort: ProductSort;
};

const list = (value: string | null) => (value ? value.split(",").filter(Boolean) : []);
const positiveInt = (value: string | null) => {
  const n = Number(value);
  return value && Number.isInteger(n) && n >= 0 ? n : undefined;
};

/**
 * Bộ lọc danh mục lưu trên URL: chia sẻ link, Back/F5 vẫn giữ nguyên lựa chọn.
 * Giá trị sai trên URL bị bỏ qua thay vì làm lỗi trang.
 */
export function useCategoryFilters(categorySlug: string) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filters = useMemo<CategoryFilters>(() => {
    const sort = searchParams.get("sort") as ProductSort | null;
    return {
      brand: list(searchParams.get("brand")),
      series: list(searchParams.get("series")),
      attrs: list(searchParams.get("attrs")).filter((a) => /^[a-z0-9_]+:[a-z0-9-]+$/.test(a)),
      inStock: searchParams.get("inStock") === "true",
      minPrice: positiveInt(searchParams.get("minPrice")),
      maxPrice: positiveInt(searchParams.get("maxPrice")),
      sort: sort && SORTS.includes(sort) ? sort : DEFAULT_SORT,
    };
  }, [searchParams]);

  const apply = (next: CategoryFilters) => {
    const params = new URLSearchParams();
    if (next.brand.length) params.set("brand", next.brand.join(","));
    if (next.series.length) params.set("series", next.series.join(","));
    if (next.attrs.length) params.set("attrs", next.attrs.join(","));
    if (next.inStock) params.set("inStock", "true");
    if (next.minPrice !== undefined) params.set("minPrice", String(next.minPrice));
    if (next.maxPrice !== undefined) params.set("maxPrice", String(next.maxPrice));
    if (next.sort !== DEFAULT_SORT) params.set("sort", next.sort);
    const qs = params.toString();
    // replace: đổi bộ lọc không tạo thêm mục lịch sử cho mỗi cú click
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const toggleIn = (values: string[], value: string) =>
    values.includes(value) ? values.filter((v) => v !== value) : [...values, value];

  const activeCount =
    filters.brand.length +
    filters.series.length +
    filters.attrs.length +
    Number(filters.inStock) +
    Number(filters.minPrice !== undefined || filters.maxPrice !== undefined);

  const apiParams: Omit<ProductListParams, "page" | "limit"> = {
    category: categorySlug,
    brand: filters.brand.join(",") || undefined,
    series: filters.series.join(",") || undefined,
    attrs: filters.attrs.join(",") || undefined,
    inStock: filters.inStock || undefined,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    sort: filters.sort,
  };

  return {
    filters,
    apiParams,
    /** Đổi bộ lọc → danh sách "Xem thêm" quay về trang 1 */
    filterKey: JSON.stringify(apiParams),
    activeCount,
    toggleBrand: (slug: string) => apply({ ...filters, brand: toggleIn(filters.brand, slug) }),
    toggleSeries: (slug: string) => apply({ ...filters, series: toggleIn(filters.series, slug) }),
    toggleAttr: (code: string, slug: string) => apply({ ...filters, attrs: toggleIn(filters.attrs, `${code}:${slug}`) }),
    isAttrSelected: (code: string, slug: string) => filters.attrs.includes(`${code}:${slug}`),
    toggleInStock: () => apply({ ...filters, inStock: !filters.inStock }),
    setPrice: (minPrice?: number, maxPrice?: number) => apply({ ...filters, minPrice, maxPrice }),
    setSort: (sort: ProductSort) => apply({ ...filters, sort }),
    reset: () => apply({ brand: [], series: [], attrs: [], inStock: false, sort: filters.sort }),
  };
}
