import { skipToken } from "@reduxjs/toolkit/query/react";
import { useGetProvincesQuery, useGetWardsQuery } from "@/services/address.service";

/** Danh sách tỉnh + phường của tỉnh đang chọn, dùng chung cho form địa chỉ và form chi nhánh */
export function useLocationOptions(provinceCode: string) {
  const provinces = useGetProvincesQuery();
  const wards = useGetWardsQuery(provinceCode || skipToken);

  return {
    provinces: provinces.data ?? [],
    // currentData: đổi tỉnh thì không hiện phường của tỉnh cũ
    wards: wards.currentData ?? [],
    isLoadingWards: wards.isFetching,
    hasProvince: Boolean(provinceCode),
    locationError: provinces.isError || wards.isError,
    retryLocations: () => {
      if (provinces.isError) void provinces.refetch();
      if (wards.isError) void wards.refetch();
    },
  };
}

export type LocationOptions = ReturnType<typeof useLocationOptions>;
