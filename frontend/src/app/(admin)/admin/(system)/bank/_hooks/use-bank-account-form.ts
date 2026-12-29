import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { bankNameOf } from "@/config/bank";
import { KEEP_FIELDS } from "@/lib/form";
import { getErrorMessage } from "@/services/base-query";
import { useSaveBankAccountMutation } from "@/services/payment.service";
import type { BankAccount } from "@/types";
import { bankAccountSchema, type BankAccountForm } from "@/validations/bank.schema";

const toForm = (a: BankAccount | null): BankAccountForm => ({
  bankCode: a?.bankCode ?? "",
  accountNumber: a?.accountNumber ?? "",
  accountName: a?.accountName ?? "",
  branch: a?.branch ?? "",
  transferPrefix: a?.transferPrefix ?? "TNT",
});

export function useBankAccountForm(account: BankAccount | null) {
  const [save, { isLoading }] = useSaveBankAccountMutation();
  const form = useForm<BankAccountForm>({
    resolver: zodResolver(bankAccountSchema),
    defaultValues: toForm(account),
  });

  const onSubmit = form.handleSubmit(async ({ branch, ...values }) => {
    try {
      const saved = await save({
        ...values,
        bankName: bankNameOf(values.bankCode),
        accountName: values.accountName.toUpperCase(),
        transferPrefix: values.transferPrefix.toUpperCase(),
        branch: branch || undefined,
      }).unwrap();
      form.reset(toForm(saved), KEEP_FIELDS);
      toast.success(account ? "Đã cập nhật tài khoản nhận tiền" : "Đã bật thanh toán chuyển khoản");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được tài khoản ngân hàng"));
    }
  });

  const watched = useWatch({ control: form.control });
  return {
    form,
    onSubmit,
    isSaving: isLoading,
    /** Giá trị đang gõ, cho khung xem trước */
    preview: {
      bankName: watched.bankCode ? bankNameOf(watched.bankCode) : "",
      accountNumber: watched.accountNumber ?? "",
      accountName: (watched.accountName ?? "").toUpperCase(),
      content: `${(watched.transferPrefix ?? "").toUpperCase()}261229123456`,
    },
  };
}
