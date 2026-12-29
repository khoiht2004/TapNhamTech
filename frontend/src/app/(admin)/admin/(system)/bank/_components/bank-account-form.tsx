"use client";

import { QrCodeIcon } from "lucide-react";
import { Panel } from "@/components/admin/panel";
import { FormField } from "@/components/form/form-field";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { BANK_OPTIONS } from "@/config/bank";
import type { BankAccount } from "@/types";
import { useBankAccountForm } from "../_hooks/use-bank-account-form";

export function BankAccountForm({ account }: { account: BankAccount | null }) {
  const { form, onSubmit, isSaving, preview } = useBankAccountForm(account);
  const { register, control, formState } = form;
  const { errors } = formState;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <Panel
        title="Tài khoản nhận chuyển khoản"
        description={
          account
            ? "Khách chuyển khoản vào tài khoản này, SePay báo về để xác nhận đơn tự động"
            : "Chưa có tài khoản: khách chỉ chọn được COD. Lưu tài khoản để bật chuyển khoản"
        }
      >
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              control={control}
              name="bankCode"
              label="Ngân hàng *"
              placeholder="Chọn ngân hàng"
              options={BANK_OPTIONS}
            />
            <FormField
              label="Số tài khoản *"
              inputMode="numeric"
              autoComplete="off"
              error={errors.accountNumber?.message}
              {...register("accountNumber")}
            />
            <FormField
              label="Tên chủ tài khoản *"
              autoComplete="off"
              placeholder="VD: CONG TY TAP NHAM"
              className="uppercase"
              error={errors.accountName?.message}
              {...register("accountName")}
            />
            <FormField
              label="Chi nhánh"
              autoComplete="off"
              error={errors.branch?.message}
              {...register("branch")}
            />
            <FormField
              label="Tiền tố nội dung chuyển khoản *"
              autoComplete="off"
              className="uppercase"
              error={errors.transferPrefix?.message}
              {...register("transferPrefix")}
            />
          </div>
          <p className="text-on-surface-variant text-xs">
            Nội dung khách phải ghi = tiền tố + mã đơn. Đổi tiền tố chỉ áp dụng cho đơn đặt sau đó.
            Tài khoản phải trùng với tài khoản đã liên kết trên SePay.
          </p>
          <SubmitButton isLoading={isSaving} className="w-full px-6 sm:w-auto sm:self-end">
            Lưu thông tin ngân hàng
          </SubmitButton>
        </form>
      </Panel>

      <Panel title="Khách sẽ thấy" description="Xem trước ở trang thanh toán">
        <div className="flex flex-col gap-4">
          <span className="bg-surface-low mx-auto flex size-32 items-center justify-center rounded-lg">
            <QrCodeIcon className="text-on-surface-variant size-14" aria-hidden />
          </span>
          <dl className="grid grid-cols-[7rem_minmax(0,1fr)] gap-x-3 gap-y-2 text-sm">
            <dt className="text-on-surface-variant">Ngân hàng</dt>
            <dd className="font-semibold">{preview.bankName || "—"}</dd>
            <dt className="text-on-surface-variant">Số tài khoản</dt>
            <dd className="font-mono break-all">{preview.accountNumber || "—"}</dd>
            <dt className="text-on-surface-variant">Chủ tài khoản</dt>
            <dd className="break-words">{preview.accountName || "—"}</dd>
            <dt className="text-on-surface-variant">Nội dung mẫu</dt>
            <dd className="text-primary font-mono font-semibold break-all">{preview.content}</dd>
          </dl>
        </div>
      </Panel>
    </div>
  );
}
