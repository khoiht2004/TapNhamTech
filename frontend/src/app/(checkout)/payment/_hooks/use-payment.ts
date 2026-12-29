import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { getErrorMessage } from "@/services/base-query";
import { useUpdateCartItemMutation } from "@/services/cart.service";
import {
  useCreateOrderMutation,
  useGetCouponsQuery,
  usePreviewOrderQuery,
} from "@/services/order.service";
import { useGetPaymentMethodsQuery } from "@/services/payment.service";
import type { CheckoutPaymentMethod, DeliveryTarget, OrderPreview } from "@/types";
import {
  homeDeliverySchema,
  storePickupSchema,
  type PaymentForm,
} from "@/validations/payment.schema";
import { useCheckoutSource } from "./use-checkout-source";
import { useDelivery } from "./use-delivery";

export function usePayment() {
  const router = useRouter();
  const { user } = useCurrentUser();
  const { items, changeBuyNowQuantity, initialCoupon } = useCheckoutSource();
  const delivery = useDelivery();
  // Next giữ lại state của trang cũ → gắn mã với ?coupon= đang mở, vào bằng mã khác thì lấy mã mới
  const [coupon, setCoupon] = useState({ source: initialCoupon, code: initialCoupon });
  const couponCode = coupon.source === initialCoupon ? coupon.code : initialCoupon;
  const setCouponCode = (code: string) => setCoupon({ source: initialCoupon, code });
  const { data: methods } = useGetPaymentMethodsQuery();
  const [chosenMethod, setPaymentMethod] = useState<CheckoutPaymentMethod>("COD");
  // Admin tắt chuyển khoản giữa chừng thì quay về COD
  const paymentMethod: CheckoutPaymentMethod = methods?.bankTransfer ? chosenMethod : "COD";

  const form = useForm<PaymentForm>({
    resolver: zodResolver(delivery.method === "HOME" ? homeDeliverySchema : storePickupSchema),
    defaultValues: { note: "", recipientName: user?.name ?? "", phone: user?.phone ?? "" },
  });

  // Mọi con số đều do server tính, client chỉ hiển thị
  const {
    data: preview,
    isFetching,
    isError,
    error,
    refetch,
  } = usePreviewOrderQuery(
    user
      ? {
          userId: user.id,
          params: { items, couponCode: couponCode || undefined, deliveryMethod: delivery.method },
        }
      : skipToken,
    { refetchOnMountOrArgChange: true },
  );
  const { data: coupons } = useGetCouponsQuery(user?.id ?? skipToken);
  const [updateCartItem, { isLoading: isUpdatingCart }] = useUpdateCartItemMutation();
  const [createOrder, { isLoading: isCreating, isSuccess: isCreated }] = useCreateOrderMutation();

  const changeQuantity = async (item: OrderPreview["items"][number], quantity: number) => {
    if (!item.cartItemId) return changeBuyNowQuantity(quantity);
    try {
      await updateCartItem({ id: item.cartItemId, quantity }).unwrap();
    } catch (err) {
      toast.error(getErrorMessage(err, "Không cập nhật được số lượng"));
    }
  };

  const getTarget = ({ recipientName, phone }: PaymentForm): DeliveryTarget | null => {
    if (delivery.method === "STORE") {
      return (
        delivery.store && {
          deliveryMethod: "STORE",
          storeId: delivery.store.id,
          recipientName,
          phone,
        }
      );
    }
    return delivery.address && { deliveryMethod: "HOME", addressId: delivery.address.id };
  };

  const placeOrder = form.handleSubmit(async (values) => {
    const target = getTarget(values);
    if (!preview || !target) return;
    try {
      const order = await createOrder({
        ...target,
        items,
        couponCode: preview.coupon?.code,
        note: values.note || undefined,
        paymentMethod,
        expectedTotal: preview.total,
      }).unwrap();
      router.replace(
        order.paymentMethod === "BANK_TRANSFER"
          ? routes.paymentTransfer(order.id)
          : routes.paymentSuccess(order.id),
      );
    } catch (err) {
      toast.error(getErrorMessage(err, "Không đặt được hàng"), { duration: 5000 });
      // Thường là giá, tồn kho hoặc mã giảm giá vừa đổi → tải lại để khách thấy số mới
      void refetch();
    }
  });

  const isInStock = preview?.items.every((i) => i.quantity <= i.maxQuantity) ?? false;
  // Đơn phải lấy trọn từ 1 chi nhánh: tổng kho đủ nhưng rải nhiều nơi thì chưa đặt được
  const fulfillingStoreIds = preview?.fulfillingStoreIds;
  const noStoreCanFulfill = Boolean(preview) && fulfillingStoreIds?.length === 0;
  const storeLacksStock =
    delivery.method === "STORE" &&
    Boolean(delivery.store) &&
    fulfillingStoreIds !== undefined &&
    !fulfillingStoreIds.includes(delivery.store!.id);
  const hasTarget =
    delivery.method === "HOME"
      ? Boolean(delivery.address) && !delivery.isFormOpen
      : Boolean(delivery.store);

  /** Lý do chưa đặt được, hiện ngay dưới nút */
  const blockedReason = !isInStock
    ? "Có sản phẩm không đủ hàng, vui lòng giảm số lượng hoặc xóa khỏi giỏ"
    : noStoreCanFulfill
      ? "Không chi nhánh nào còn đủ hàng cho trọn đơn, vui lòng giảm số lượng hoặc tách thành nhiều đơn"
      : storeLacksStock
        ? "Cửa hàng này không đủ hàng cho đơn, vui lòng chọn cửa hàng khác"
        : !hasTarget
          ? delivery.method === "HOME"
            ? "Vui lòng lưu địa chỉ nhận hàng để tiếp tục"
            : "Vui lòng chọn cửa hàng để nhận hàng"
          : null;

  const isPlacing = isCreating || isCreated;
  return {
    form,
    delivery,
    preview,
    errorMessage: isError && !preview ? getErrorMessage(error, "Không tải được đơn hàng") : null,
    retry: () => void refetch(),
    isUpdating: isFetching || isUpdatingCart,
    changeQuantity,
    coupons: coupons ?? [],
    couponCode,
    setCouponCode,
    couponSource: initialCoupon,
    placeOrder,
    paymentMethod,
    setPaymentMethod,
    bankTransferEnabled: Boolean(methods?.bankTransfer),
    holdMinutes: methods?.holdMinutes ?? 30,
    isPlacing,
    blockedReason,
    fulfillingStoreIds,
    canPlace: !blockedReason && !isPlacing && !isFetching && !isUpdatingCart,
  };
}
