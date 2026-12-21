import { zodResolver } from "@hookform/resolvers/zod";
import { addMonths, format } from "date-fns";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useSaveCouponMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminCoupon } from "@/types";
import { couponSchema, type CouponFormInput, type CouponFormOutput } from "@/validations/admin.schema";

const toDate = (date: Date | string) => format(date, "yyyy-MM-dd");

function toFormValues(coupon: AdminCoupon | null): CouponFormInput {
  if (!coupon) {
    const today = new Date();
    return {
      code: "",
      description: "",
      type: "PERCENT",
      value: null,
      minOrderValue: 0,
      maxDiscount: null,
      usageLimit: null,
      perUserLimit: 1,
      audience: "ALL",
      startDate: toDate(today),
      endDate: toDate(addMonths(today, 1)),
    };
  }
  const { code, type, value, minOrderValue, maxDiscount, usageLimit, perUserLimit, audience } = coupon;
  return {
    code,
    type,
    value,
    minOrderValue,
    maxDiscount,
    usageLimit,
    perUserLimit,
    audience,
    description: coupon.description ?? "",
    startDate: toDate(coupon.startsAt),
    endDate: toDate(coupon.endsAt),
  };
}

/** coupon = null → tạo mới */
export function useCouponForm(coupon: AdminCoupon | null, onSaved: () => void) {
  const [save, { isLoading }] = useSaveCouponMutation();
  const form = useForm<CouponFormInput, unknown, CouponFormOutput>({
    resolver: zodResolver(couponSchema),
    defaultValues: toFormValues(coupon),
  });
  const type = useWatch({ control: form.control, name: "type" });

  const onSubmit = form.handleSubmit(async (body) => {
    try {
      await save({ id: coupon?.id ?? null, body }).unwrap();
      toast.success(coupon ? `Đã cập nhật mã ${body.code}` : `Đã tạo mã ${body.code}`);
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được coupon"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isLoading,
    isPercent: type === "PERCENT",
    /** Đã có người dùng thì không đổi tên mã */
    isCodeLocked: (coupon?.usedCount ?? 0) > 0,
  };
}
