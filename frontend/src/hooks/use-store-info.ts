import { use } from "react";
import { StoreInfoContext } from "@/components/providers/store-info-provider";
import { APP_NAME, APP_SHORT_NAME, APP_TAGLINE } from "@/constants";
import { useGetStoreInfoQuery } from "@/services/store.service";

/**
 * Thông tin cửa hàng do admin cài đặt.
 * Ưu tiên: API mới nhất → bản server lấy sẵn (có ngay từ HTML, không nháy) → hằng số dự phòng.
 */
export function useStoreInfo() {
  const initial = use(StoreInfoContext);
  const { data } = useGetStoreInfoQuery();
  const info = data ?? initial ?? undefined;

  return {
    name: info?.name ?? APP_NAME,
    shortName: info?.shortName ?? APP_SHORT_NAME,
    tagline: info?.tagline ?? APP_TAGLINE,
    info,
  };
}
