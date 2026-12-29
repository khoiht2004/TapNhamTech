import { BanknoteIcon, QrCodeIcon } from "lucide-react";
import { RadioCard } from "@/components/form/radio-card";
import type { CheckoutPaymentMethod } from "@/types";
import { StepHeading } from "./step-heading";

type PaymentMethodSectionProps = {
  value: CheckoutPaymentMethod;
  onChange: (method: CheckoutPaymentMethod) => void;
  /** Admin chưa cấu hình tài khoản nhận thì chuyển khoản bị khóa (backend cũng chặn) */
  bankTransferEnabled: boolean;
  holdMinutes: number;
};

export function PaymentMethodSection({
  value,
  onChange,
  bankTransferEnabled,
  holdMinutes,
}: PaymentMethodSectionProps) {
  return (
    <section className="border-outline-variant bg-surface-lowest flex flex-col gap-5 rounded-lg border p-4 sm:p-6">
      <StepHeading step={2} title="Phương thức thanh toán" />
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Phương thức thanh toán</legend>
        <RadioCard name="payment-method" checked={value === "COD"} onSelect={() => onChange("COD")}>
          <span className="typo-title-sm flex items-center gap-2">
            <BanknoteIcon className="text-primary size-4.5" aria-hidden />
            Tiền mặt (COD)
          </span>
          <span className="text-on-surface-variant text-xs">
            Kiểm tra hàng rồi trả tiền khi nhận
          </span>
        </RadioCard>
        <RadioCard
          name="payment-method"
          checked={value === "BANK_TRANSFER"}
          disabled={!bankTransferEnabled}
          onSelect={() => onChange("BANK_TRANSFER")}
        >
          <span
            className={
              bankTransferEnabled
                ? "typo-title-sm flex flex-wrap items-center gap-2"
                : "typo-title-sm text-on-surface-variant flex flex-wrap items-center gap-2"
            }
          >
            <QrCodeIcon
              className={bankTransferEnabled ? "text-primary size-4.5" : "size-4.5"}
              aria-hidden
            />
            Chuyển khoản
            {!bankTransferEnabled && (
              <span className="bg-surface-container rounded-sm px-2 py-0.5 text-[11px] font-medium">
                Chưa mở
              </span>
            )}
          </span>
          <span className="text-on-surface-variant text-xs">
            Quét mã QR qua ứng dụng ngân hàng, giữ hàng {holdMinutes} phút
          </span>
        </RadioCard>
      </fieldset>
    </section>
  );
}
