"use client";

import { AdminPage } from "@/components/admin/admin-page";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetStoreInfoQuery } from "@/services/store.service";
import { BranchPanel } from "./branch-panel";
import { StoreInfoForm } from "./store-info-form";

export function StoreView() {
  // Form sửa phải lấy dữ liệu mới nhất, không dùng useStoreInfo vì bản server cache có thể đã cũ
  const { data: info } = useGetStoreInfoQuery(undefined, { refetchOnMountOrArgChange: true });

  return (
    <AdminPage title="Thông tin cửa hàng">
      {info ? <StoreInfoForm info={info} /> : <Skeleton className="h-96 rounded-lg" />}
      <BranchPanel />
    </AdminPage>
  );
}
