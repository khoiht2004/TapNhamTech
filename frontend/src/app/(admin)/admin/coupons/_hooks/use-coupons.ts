import { useState } from "react";
import { toast } from "sonner";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAdminCouponsQuery, useSetCouponActiveMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminCoupon, CouponFilter } from "@/types";

export function useCoupons() {
  const list = useListFilter<CouponFilter>("all");
  const { data, isFetching, isError, refetch } = useGetAdminCouponsQuery(
    { status: list.filter, search: list.search, page: list.page },
    { refetchOnMountOrArgChange: true },
  );
  const [setActive, { isLoading: isToggling }] = useSetCouponActiveMutation();
  /** undefined = đóng form, null = tạo mới */
  const [editing, setEditing] = useState<AdminCoupon | null | undefined>(undefined);

  const toggleActive = async ({ id, code, isActive }: AdminCoupon) => {
    try {
      await setActive({ id, isActive: !isActive }).unwrap();
      toast.success(isActive ? `Đã tạm dừng mã ${code}` : `Đã bật lại mã ${code}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái coupon"));
    }
  };

  return {
    list,
    data,
    isFetching,
    isError,
    retry: () => void refetch(),
    toggleActive,
    isToggling,
    editing,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeForm: () => setEditing(undefined),
  };
}
