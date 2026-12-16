import { apiSlice } from "@/store/api-slice";
import type { Brand, CategoryNode, HomeData, Paginated, ProductCard, ProductListParams } from "@/types";
import { unwrapData } from "./base-query";

export const catalogService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getCategories: builder.query<CategoryNode[], void>({
      query: () => "/categories",
      transformResponse: unwrapData<CategoryNode[]>,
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
  }),
});

export const { useGetBrandsQuery, useGetCategoriesQuery, useGetHomeQuery, useGetProductsQuery } = catalogService;
