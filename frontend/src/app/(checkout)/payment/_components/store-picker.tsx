import type { UseFormReturn } from "react-hook-form";
import { FormField } from "@/components/form/form-field";
import { RadioCard } from "@/components/form/radio-card";
import { formatAddress } from "@/utils/address";
import type { PaymentForm } from "@/validations/payment.schema";
import type { useDelivery } from "../_hooks/use-delivery";
import { LoadError } from "./address-picker";

type StorePickerProps = {
  delivery: ReturnType<typeof useDelivery>;
  form: UseFormReturn<PaymentForm>;
  fulfillingStoreIds?: string[];
};

export function StorePicker({ delivery, form, fulfillingStoreIds }: StorePickerProps) {
  const { errors } = form.formState;
  if (delivery.isError)
    return <LoadError message="Không tải được danh sách cửa hàng" onRetry={delivery.retry} />;

  return (
    <div className="flex flex-col gap-4">
      <h3 className="typo-title-md text-on-surface">Chọn cửa hàng</h3>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Chọn cửa hàng để nhận hàng</legend>
        {delivery.stores.map((store) => {
          const lacksStock =
            fulfillingStoreIds !== undefined && !fulfillingStoreIds.includes(store.id);
          return (
            <RadioCard
              key={store.id}
              name="store"
              checked={store.id === delivery.store?.id}
              disabled={lacksStock}
              onSelect={() => delivery.pickStore(store.id)}
            >
              <span className="typo-title-sm">{store.name}</span>
              <span className="text-on-surface-variant text-xs leading-relaxed">
                {formatAddress(store)}
              </span>
              {lacksStock && (
                <span className="text-destructive text-xs font-medium">
                  Không đủ hàng cho đơn này
                </span>
              )}
            </RadioCard>
          );
        })}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          label="Người đến nhận *"
          autoComplete="name"
          error={errors.recipientName?.message}
          {...form.register("recipientName")}
        />
        <FormField
          label="Số điện thoại *"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          error={errors.phone?.message}
          {...form.register("phone")}
        />
      </div>
    </div>
  );
}
