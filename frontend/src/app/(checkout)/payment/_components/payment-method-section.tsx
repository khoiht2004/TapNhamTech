import { BanknoteIcon, QrCodeIcon } from "lucide-react";
import { RadioCard } from "@/components/form/radio-card";
import { StepHeading } from "./step-heading";

/** Chuyển khoản chưa mở (backend cũng chặn) → chỉ COD chọn được, chưa cần state */
export function PaymentMethodSection() {
  return (
    <section className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-4 sm:p-6">
      <StepHeading step={2} title="Phương thức thanh toán" />
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="sr-only">Phương thức thanh toán</legend>
        <RadioCard name="payment-method" checked onSelect={() => {}}>
          <span className="flex items-center gap-2 typo-title-sm">
            <BanknoteIcon className="size-4.5 text-primary" aria-hidden />
            Tiền mặt (COD)
          </span>
          <span className="text-xs text-on-surface-variant">Kiểm tra hàng rồi trả tiền khi nhận</span>
        </RadioCard>
        <RadioCard name="payment-method" checked={false} disabled onSelect={() => {}}>
          <span className="flex flex-wrap items-center gap-2 typo-title-sm text-on-surface-variant">
            <QrCodeIcon className="size-4.5" aria-hidden />
            Chuyển khoản
            <span className="rounded-sm bg-surface-container px-2 py-0.5 text-[11px] font-medium">Sắp có</span>
          </span>
          <span className="text-xs text-on-surface-variant">Quét mã QR qua ứng dụng ngân hàng</span>
        </RadioCard>
      </fieldset>
    </section>
  );
}
