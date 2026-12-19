import { apiSlice } from "@/store/api-slice";
import type {
  Brand,
  CategoryDetail,
  CategoryNode,
  HomeData,
  Paginated,
  ProductCard,
  ProductDetail,
  ProductListParams,
  ProductReview,
} from "@/types";
import { unwrapData } from "./base-query";

export const catalogService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryNode[], void>({
      query: () => "/categories",
      transformResponse: unwrapData<CategoryNode[]>,
    }),
    getCategory: builder.query<CategoryDetail, string>({
      query: (slug) => `/categories/${encodeURIComponent(slug)}`,
      transformResponse: unwrapData<CategoryDetail>,
    }),
    getBrands: builder.query<Brand[], void>({
      query: () => "/brands",
      transformResponse: unwrapData<Brand[]>,
    }),
    getHome: builder.query<HomeData, void>({
      query: () => "/home",
      transformResponse: unwrapData<HomeData>,
    }),
    getProducts: builder.query<Paginated<ProductCard>, ProductListParams>({
      query: (params) => ({ url: "/products", params }),
      transformResponse: unwrapData<Paginated<ProductCard>>,
    }),
    getProduct: builder.query<ProductDetail, string>({
      query: (slug) => `/products/${encodeURIComponent(slug)}`,
      transformResponse: unwrapData<ProductDetail>,
    }),
    getSimilarProducts: builder.query<ProductCard[], { slug: string; limit?: number }>({
      query: ({ slug, limit }) => ({ url: `/products/${encodeURIComponent(slug)}/similar`, params: { limit } }),
      transformResponse: unwrapData<ProductCard[]>,
    }),
    getProductReviews: builder.query<Paginated<ProductReview>, { slug: string; page?: number; limit?: number }>({
      query: ({ slug, ...params }) => ({ url: `/products/${encodeURIComponent(slug)}/reviews`, params }),
      transformResponse: unwrapData<Paginated<ProductReview>>,
    }),
  }),
});

export const {
  useGetBrandsQuery,
  useGetCategoriesQuery,
  useGetCategoryQuery,
  useGetHomeQuery,
  useGetProductQuery,
  useGetProductReviewsQuery,
  useGetProductsQuery,
  useGetSimilarProductsQuery,
} = catalogService;
