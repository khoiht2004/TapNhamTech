import { apiSlice } from "@/store/api-slice";
import type {
  AdjustStockBody,
  AdminBrand,
  AdminCategory,
  AdminCoupon,
  AdminCouponList,
  AdminCouponListParams,
  AdminProduct,
  AdminProductDetail,
  AdminProductListParams,
  FlashSale,
  Paginated,
  ProductStatus,
  SaveCouponBody,
  SaveFlashSaleBody,
  SaveProductBody,
  SpecLabel,
  VariantOption,
  QuickLookupItem,
  StockMovement,
  StockMovementParams,
} from "@/types";
import { unwrapData } from "./base-query";

type CategoryBody = { name: string; parentId: string | null; imageUrl: string | null };
type BrandBody = { name: string; logoUrl: string | null };
/** Thư mục ảnh trên Cloudinary, khớp ADMIN_UPLOAD_FOLDERS ở backend */
export type AdminUploadFolder = "products" | "categories" | "brands";
type FlashSaleItemBody = { salePrice: number; quantity: number };

/** Sản phẩm, danh mục, flash sale, coupon trong trang quản trị */
export const adminProductService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProducts: builder.query<Paginated<AdminProduct>, AdminProductListParams>({
      query: (params) => ({ url: "/admin/products", params }),
      transformResponse: unwrapData<Paginated<AdminProduct>>,
      providesTags: ["AdminProduct"],
    }),
    getAdminProduct: builder.query<AdminProductDetail, string>({
      query: (id) => `/admin/products/${encodeURIComponent(id)}`,
      transformResponse: unwrapData<AdminProductDetail>,
      providesTags: ["AdminProduct"],
    }),
    getStockMovements: builder.query<Paginated<StockMovement>, StockMovementParams>({
      query: ({ productId, ...params }) => ({
        url: `/admin/products/${encodeURIComponent(productId)}/stock-movements`,
        params,
      }),
      transformResponse: unwrapData<Paginated<StockMovement>>,
      providesTags: ["AdminProduct"],
    }),
    getAdminBrands: builder.query<AdminBrand[], void>({
      query: () => "/admin/brands",
      transformResponse: unwrapData<AdminBrand[]>,
      providesTags: ["AdminBrand"],
    }),
    saveBrand: builder.mutation<AdminBrand[], { id: string | null; body: BrandBody }>({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/brands/${id}`, method: "PUT", body }
          : { url: "/admin/brands", method: "POST", body },
      transformResponse: unwrapData<AdminBrand[]>,
      invalidatesTags: ["AdminBrand", "AdminProduct", "Catalog"],
    }),
    setBrandActive: builder.mutation<AdminBrand[], { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/brands/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<AdminBrand[]>,
      invalidatesTags: ["AdminBrand", "Catalog"],
    }),
    getSpecLabels: builder.query<SpecLabel[], string>({
      query: (category) => ({ url: "/admin/products/spec-labels", params: { category } }),
      transformResponse: unwrapData<SpecLabel[]>,
      providesTags: ["AdminProduct"],
    }),
    searchVariants: builder.query<VariantOption[], string>({
      query: (search) => ({ url: "/admin/products/variants", params: { search } }),
      transformResponse: unwrapData<VariantOption[]>,
      providesTags: ["AdminProduct"],
    }),
    quickLookupProducts: builder.query<QuickLookupItem[], string>({
      query: (q) => ({ url: "/admin/products/quick-lookup", params: { q } }),
      transformResponse: unwrapData<QuickLookupItem[]>,
      providesTags: ["AdminProduct"],
    }),
    createProduct: builder.mutation<AdminProductDetail, SaveProductBody>({
      query: (body) => ({ url: "/admin/products", method: "POST", body }),
      transformResponse: unwrapData<AdminProductDetail>,
      invalidatesTags: ["AdminProduct", "AdminCategory", "Catalog"],
    }),
    updateProduct: builder.mutation<AdminProductDetail, { id: string; body: SaveProductBody }>({
      query: ({ id, body }) => ({ url: `/admin/products/${id}`, method: "PUT", body }),
      transformResponse: unwrapData<AdminProductDetail>,
      invalidatesTags: ["AdminProduct", "AdminCategory", "FlashSale", "Catalog"],
    }),
    adjustProductStock: builder.mutation<AdminProductDetail, { id: string; body: AdjustStockBody }>(
      {
        query: ({ id, body }) => ({ url: `/admin/products/${id}/stock`, method: "PATCH", body }),
        transformResponse: unwrapData<AdminProductDetail>,
        invalidatesTags: ["AdminProduct", "Catalog"],
      },
    ),
    setProductStatus: builder.mutation<null, { id: string; status: ProductStatus }>({
      query: ({ id, status }) => ({
        url: `/admin/products/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminProduct", "FlashSale", "Catalog"],
    }),
    uploadAdminImage: builder.mutation<{ url: string }, { folder: AdminUploadFolder; file: File }>({
      query: ({ folder, file }) => {
        const body = new FormData();
        body.append("image", file);
        return {
          url: `/admin/uploads/${folder}`,
          method: "POST",
          body,
          headers: { "Content-Type": "multipart/form-data" },
        };
      },
      transformResponse: unwrapData<{ url: string }>,
    }),

    getAdminCategories: builder.query<AdminCategory[], void>({
      query: () => "/admin/categories",
      transformResponse: unwrapData<AdminCategory[]>,
      providesTags: ["AdminCategory"],
    }),
    saveCategory: builder.mutation<AdminCategory[], { id: string | null; body: CategoryBody }>({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/categories/${id}`, method: "PUT", body }
          : { url: "/admin/categories", method: "POST", body },
      transformResponse: unwrapData<AdminCategory[]>,
      invalidatesTags: ["AdminCategory", "AdminProduct", "Catalog"],
    }),
    setCategoryActive: builder.mutation<AdminCategory[], { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/categories/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<AdminCategory[]>,
      invalidatesTags: ["AdminCategory", "Catalog"],
    }),

    getFlashSales: builder.query<FlashSale[], void>({
      query: () => "/admin/flash-sales",
      transformResponse: unwrapData<FlashSale[]>,
      providesTags: ["FlashSale"],
    }),
    saveFlashSale: builder.mutation<FlashSale, { id: string | null; body: SaveFlashSaleBody }>({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/flash-sales/${id}`, method: "PUT", body }
          : { url: "/admin/flash-sales", method: "POST", body },
      transformResponse: unwrapData<FlashSale>,
      invalidatesTags: ["FlashSale", "Catalog"],
    }),
    setFlashSaleActive: builder.mutation<FlashSale, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/flash-sales/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<FlashSale>,
      invalidatesTags: ["FlashSale", "Catalog"],
    }),
    addFlashSaleItem: builder.mutation<
      FlashSale,
      { saleId: string; body: FlashSaleItemBody & { variantId: string } }
    >({
      query: ({ saleId, body }) => ({
        url: `/admin/flash-sales/${saleId}/items`,
        method: "POST",
        body,
      }),
      transformResponse: unwrapData<FlashSale>,
      invalidatesTags: ["FlashSale", "Catalog"],
    }),
    updateFlashSaleItem: builder.mutation<
      FlashSale,
      { saleId: string; itemId: string; body: FlashSaleItemBody }
    >({
      query: ({ saleId, itemId, body }) => ({
        url: `/admin/flash-sales/${saleId}/items/${itemId}`,
        method: "PUT",
        body,
      }),
      transformResponse: unwrapData<FlashSale>,
      invalidatesTags: ["FlashSale", "Catalog"],
    }),
    removeFlashSaleItem: builder.mutation<FlashSale, { saleId: string; itemId: string }>({
      query: ({ saleId, itemId }) => ({
        url: `/admin/flash-sales/${saleId}/items/${itemId}`,
        method: "DELETE",
      }),
      transformResponse: unwrapData<FlashSale>,
      invalidatesTags: ["FlashSale", "Catalog"],
    }),

    getAdminCoupons: builder.query<AdminCouponList, AdminCouponListParams>({
      query: (params) => ({ url: "/admin/coupons", params }),
      transformResponse: unwrapData<AdminCouponList>,
      providesTags: ["AdminCoupon"],
    }),
    saveCoupon: builder.mutation<AdminCoupon, { id: string | null; body: SaveCouponBody }>({
      query: ({ id, body }) =>
        id
          ? { url: `/admin/coupons/${id}`, method: "PUT", body }
          : { url: "/admin/coupons", method: "POST", body },
      transformResponse: unwrapData<AdminCoupon>,
      invalidatesTags: ["AdminCoupon"],
    }),
    setCouponActive: builder.mutation<null, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/coupons/${id}/active`,
        method: "PATCH",
        body: { isActive },
      }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["AdminCoupon"],
    }),
  }),
});

export const {
  useGetAdminProductsQuery,
  useGetAdminProductQuery,
  useGetStockMovementsQuery,
  useGetAdminBrandsQuery,
  useSaveBrandMutation,
  useSetBrandActiveMutation,
  useGetSpecLabelsQuery,
  useSearchVariantsQuery,
  useQuickLookupProductsQuery,
  useCreateProductMutation,
  useUpdateProductMutation,
  useAdjustProductStockMutation,
  useSetProductStatusMutation,
  useUploadAdminImageMutation,
  useGetAdminCategoriesQuery,
  useSaveCategoryMutation,
  useSetCategoryActiveMutation,
  useGetFlashSalesQuery,
  useSaveFlashSaleMutation,
  useSetFlashSaleActiveMutation,
  useAddFlashSaleItemMutation,
  useUpdateFlashSaleItemMutation,
  useRemoveFlashSaleItemMutation,
  useGetAdminCouponsQuery,
  useSaveCouponMutation,
  useSetCouponActiveMutation,
} = adminProductService;
