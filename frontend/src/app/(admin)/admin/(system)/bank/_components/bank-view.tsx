"use client";

import { Loader2Icon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { useGetBankAccountQuery } from "@/services/payment.service";
import { BankAccountForm } from "./bank-account-form";
import { BankTransactionsPanel } from "./bank-transactions-panel";

export function BankView() {
  const { data: account, isLoading, isError, refetch } = useGetBankAccountQuery();

  return (
    <AdminPage title="Ngân hàng chuyển khoản">
      {isLoading ? (
        <Loader2Icon
          className="text-on-surface-variant mx-auto size-6 animate-spin"
          aria-label="Đang tải"
        />
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 py-10 text-center">
          <p className="typo-title-sm">Không tải được tài khoản ngân hàng</p>
          <Button variant="outline" className="h-11 px-5" onClick={() => void refetch()}>
            Thử lại
          </Button>
        </div>
      ) : (
        // key: lưu xong tạo tài khoản mới thì form khởi tạo lại từ dữ liệu server
        <BankAccountForm key={account?.updatedAt ?? "new"} account={account ?? null} />
      )}
      <BankTransactionsPanel />
    </AdminPage>
  );
}
