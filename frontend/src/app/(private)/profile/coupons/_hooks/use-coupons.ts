import { skipToken } from "@reduxjs/toolkit/query/react";
import { useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useGetMyCouponsQuery } from "@/services/coupon.service";
import type { CouponWallet } from "@/types";

export type CouponTab = keyof CouponWallet;

export function useCoupons() {
  const { user } = useCurrentUser();
  const { data, isError, refetch } = useGetMyCouponsQuery(user?.id ?? skipToken, { refetchOnMountOrArgChange: true });
  const [tab, setTab] = useState<CouponTab>("usable");

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Đã sao chép mã ${code}`);
    } catch {
      // Trình duyệt chặn clipboard (trang http, chưa cấp quyền)
      toast.error(`Không sao chép được, mã của bạn là ${code}`);
    }
  };

  return { wallet: data, isError: isError && !data, retry: () => void refetch(), tab, setTab, copy };
}
