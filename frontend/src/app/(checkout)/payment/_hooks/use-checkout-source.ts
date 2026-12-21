import { useRouter, useSearchParams } from "next/navigation";
import { routes } from "@/config/routes";
import type { CheckoutItem } from "@/types";

const MAX_QUANTITY = 10;

/** Có ?variant= → "Mua ngay" đúng món đó; không có → thanh toán cả giỏ hàng (items = undefined) */
export function useCheckoutSource() {
  const router = useRouter();
  const params = useSearchParams();
  const variantId = params.get("variant");
  // URL sửa tay được → ép về số nguyên trong khoảng cho phép
  const quantity = Math.min(Math.max(Math.trunc(Number(params.get("qty"))) || 1, 1), MAX_QUANTITY);

  const items: CheckoutItem[] | undefined = variantId ? [{ variantId, quantity }] : undefined;
  const changeBuyNowQuantity = (next: number) => {
    if (variantId) router.replace(routes.payment({ variantId, quantity: next }), { scroll: false });
  };

  /** ?coupon= từ nút "Dùng ngay" ở kho coupon */
  const initialCoupon = params.get("coupon")?.trim().toUpperCase() ?? "";

  return { items, changeBuyNowQuantity, initialCoupon };
}
