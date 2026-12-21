import { apiSlice } from "@/store/api-slice";
import type { StoreInfo } from "@/types";
import { unwrapData } from "./base-query";

export const storeService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getStoreInfo: builder.query<StoreInfo, void>({
      query: () => "/store/info",
      transformResponse: unwrapData<StoreInfo>,
      providesTags: ["Store"],
    }),
  }),
});

export const { useGetStoreInfoQuery } = storeService;
