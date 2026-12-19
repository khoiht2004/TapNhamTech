import { AddressForm } from "@/components/address/address-form";
import { RadioCard } from "@/components/form/radio-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatAddress } from "@/utils/address";
import type { useDelivery } from "../_hooks/use-delivery";

export function AddressPicker({ delivery }: { delivery: ReturnType<typeof useDelivery> }) {
  const { addresses, address, isFormOpen, mustAddAddress, editingAddress } = delivery;

  if (delivery.isLoadingAddresses) return <Skeleton className="h-28 rounded-lg" />;
  if (delivery.isError) return <LoadError message="Không tải được sổ địa chỉ" onRetry={delivery.retry} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="typo-title-md text-on-surface">Địa chỉ nhận hàng</h3>
        {!isFormOpen && (
          <div className="flex gap-1">
            <Button variant="ghost" className="h-10 px-3 text-primary hover:text-primary" onClick={delivery.openEditForm}>
              Sửa địa chỉ đang chọn
            </Button>
            <Button variant="ghost" className="h-10 px-3 text-primary hover:text-primary" onClick={delivery.openNewForm}>
              Thêm địa chỉ
            </Button>
          </div>
        )}
      </div>

      {mustAddAddress && (
        <p className="text-sm text-on-surface-variant">
          Tài khoản chưa có địa chỉ nào. Nhập một lần, những đơn sau sẽ được điền sẵn.
        </p>
      )}

      {isFormOpen ? (
        <AddressForm
          key={editingAddress?.id ?? "new"}
          address={editingAddress}
          onSaved={delivery.onAddressSaved}
          onCancel={mustAddAddress ? undefined : delivery.closeForm}
          submitLabel="Lưu và giao tới đây"
        />
      ) : (
        <fieldset className="grid gap-3 sm:grid-cols-2">
          <legend className="sr-only">Chọn địa chỉ nhận hàng</legend>
          {addresses.map((item) => (
            <RadioCard
              key={item.id}
              name="address"
              checked={item.id === address?.id}
              onSelect={() => delivery.pickAddress(item.id)}
            >
              <span className="flex flex-wrap items-center justify-between gap-2 typo-title-sm">
                {item.label ?? "Địa chỉ"}
                {item.isDefault && (
                  <span className="rounded-sm bg-secondary-container px-2 py-0.5 text-[11px] font-medium text-on-secondary-container">
                    Mặc định
                  </span>
                )}
              </span>
              <span className="text-sm">
                {item.recipientName} · <span className="tabular-nums">{item.phone}</span>
              </span>
              <span className="text-xs leading-relaxed text-on-surface-variant">{formatAddress(item)}</span>
            </RadioCard>
          ))}
        </fieldset>
      )}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-on-surface-variant">
      {message}
      <Button variant="outline" onClick={onRetry}>
        Thử lại
      </Button>
    </p>
  );
}
