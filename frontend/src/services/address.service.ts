import { apiSlice } from "@/store/api-slice";
import type { Address, LocationOption } from "@/types";
import type { AddressForm } from "@/validations/account.schema";
import { unwrapData } from "./base-query";

/** Danh mục tỉnh/phường gần như không đổi → giữ cache 1 giờ */
const LOCATION_CACHE_SECONDS = 3600;

export const addressService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getProvinces: builder.query<LocationOption[], void>({
      query: () => "/locations/provinces",
      transformResponse: unwrapData<LocationOption[]>,
      keepUnusedDataFor: LOCATION_CACHE_SECONDS,
    }),
    getWards: builder.query<LocationOption[], string>({
      query: (provinceCode) => `/locations/provinces/${encodeURIComponent(provinceCode)}/wards`,
      transformResponse: unwrapData<LocationOption[]>,
      keepUnusedDataFor: LOCATION_CACHE_SECONDS,
    }),
    /** Tham số userId chỉ để tách cache theo tài khoản (server lấy user từ token) */
    getAddresses: builder.query<Address[], string>({
      query: () => "/addresses",
      transformResponse: unwrapData<Address[]>,
      providesTags: ["Address"],
    }),
    createAddress: builder.mutation<Address, AddressForm>({
      query: (body) => ({ url: "/addresses", method: "POST", body }),
      transformResponse: unwrapData<Address>,
      invalidatesTags: ["Address"],
    }),
    updateAddress: builder.mutation<Address, { id: string; body: AddressForm }>({
      query: ({ id, body }) => ({ url: `/addresses/${id}`, method: "PUT", body }),
      transformResponse: unwrapData<Address>,
      invalidatesTags: ["Address"],
    }),
    setDefaultAddress: builder.mutation<Address, string>({
      query: (id) => ({ url: `/addresses/${id}/default`, method: "PATCH" }),
      transformResponse: unwrapData<Address>,
      invalidatesTags: ["Address"],
    }),
    deleteAddress: builder.mutation<null, string>({
      query: (id) => ({ url: `/addresses/${id}`, method: "DELETE" }),
      transformResponse: unwrapData<null>,
      invalidatesTags: ["Address"],
    }),
  }),
});

export const {
  useGetProvincesQuery,
  useGetWardsQuery,
  useGetAddressesQuery,
  useCreateAddressMutation,
  useUpdateAddressMutation,
  useSetDefaultAddressMutation,
  useDeleteAddressMutation,
} = addressService;
