import { RocketIcon, StoreIcon } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/form/form-field";
import { RadioCard } from "@/components/form/radio-card";
import type { PaymentForm } from "@/validations/payment.schema";
import type { useDelivery } from "../_hooks/use-delivery";
import { AddressPicker } from "./address-picker";
import { StorePicker } from "./store-picker";
import { StepHeading } from "./step-heading";

type DeliverySectionProps = { delivery: ReturnType<typeof useDelivery>; form: UseFormReturn<PaymentForm> };

export function DeliverySection({ delivery, form }: DeliverySectionProps) {
  const { method, setMethod } = delivery;

  return (
    <section className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6">
      <StepHeading step={1} title="Hình thức nhận hàng" />

      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Hình thức nhận hàng</legend>
        <RadioCard name="delivery-method" checked={method === "HOME"} onSelect={() => setMethod("HOME")}>
          <span className="flex items-center gap-2 typo-title-sm">
            <RocketIcon className="size-4.5 text-primary" aria-hidden />
            Giao tận nơi
          </span>
          <span className="text-xs text-on-surface-variant">Nội thành trong 2 giờ · Miễn phí đơn từ 500.000₫</span>
        </RadioCard>
        <RadioCard name="delivery-method" checked={method === "STORE"} onSelect={() => setMethod("STORE")}>
          <span className="flex items-center gap-2 typo-title-sm">
            <StoreIcon className="size-4.5 text-primary" aria-hidden />
            Nhận tại cửa hàng
          </span>
          <span className="text-xs text-on-surface-variant">Giữ hàng 24 giờ · Không mất phí vận chuyển</span>
        </RadioCard>
      </fieldset>

      <div className="border-t border-outline-variant pt-5">
        {method === "HOME" ? <AddressPicker delivery={delivery} /> : <StorePicker delivery={delivery} form={form} />}
      </div>

      <div className="border-t border-outline-variant pt-5">
        <FormField
          label="Ghi chú cho đơn hàng (tùy chọn)"
          placeholder="VD: Giao giờ hành chính, gọi trước 15 phút"
          maxLength={500}
          error={form.formState.errors.note?.message}
          {...form.register("note")}
        />
      </div>
    </section>
  );
}
