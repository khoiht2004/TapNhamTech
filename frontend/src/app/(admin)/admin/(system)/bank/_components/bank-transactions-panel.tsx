"use client";

import Link from "next/link";
import { BanIcon, LinkIcon, Undo2Icon } from "lucide-react";
import { DataTable, type Column } from "@/components/admin/data-table";
import { FormDialog } from "@/components/admin/form-dialog";
import { Panel } from "@/components/admin/panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/common/pagination";
import { SelectFilter } from "@/components/common/select-filter";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { BANK_TX_FILTERS, BANK_TX_STATUS } from "@/config/bank";
import type { BankTransaction } from "@/types";
import { formatDateTime } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useBankTransactions } from "../_hooks/use-bank-transactions";

export function BankTransactionsPanel() {
  const t = useBankTransactions();

  const columns: Column<BankTransaction>[] = [
    {
      header: "Thời gian",
      cell: (tx) => (
        <span className="flex flex-col text-xs tabular-nums">
          {formatDateTime(tx.transactionDate ?? tx.createdAt)}
          {tx.gateway && <span className="text-on-surface-variant">{tx.gateway}</span>}
        </span>
      ),
    },
    {
      header: "Số tiền",
      cell: (tx) => (
        <span className="typo-title-sm text-success tabular-nums">+{formatPrice(tx.amount)}</span>
      ),
    },
    {
      header: "Nội dung",
      cell: (tx) => (
        <span className="flex max-w-80 flex-col gap-0.5 whitespace-normal">
          <span className="font-mono text-xs break-words">{tx.content || "(trống)"}</span>
          {tx.note && <span className="text-on-surface-variant text-xs">{tx.note}</span>}
        </span>
      ),
    },
    {
      header: "Trạng thái",
      cell: (tx) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={BANK_TX_STATUS[tx.status]} />
          {tx.order && (
            <Link
              href={`/admin/orders?order=${tx.order.id}`}
              className="text-primary text-xs hover:underline"
            >
              Đơn #{tx.order.code}
            </Link>
          )}
        </span>
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (tx) =>
        tx.status === "MATCHED" || tx.status === "REFUND" ? null : (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              className="size-11"
              aria-label={`Gán giao dịch ${formatPrice(tx.amount)} vào đơn`}
              title="Gán vào đơn"
              onClick={() => t.openMatch(tx)}
            >
              <LinkIcon aria-hidden />
            </Button>
            {tx.status === "UNMATCHED" && (
              <Button
                variant="ghost"
                className="size-11"
                aria-label={`Hoàn lại giao dịch ${formatPrice(tx.amount)} cho khách`}
                title="Hoàn tiền cho khách"
                onClick={() => t.openRefund(tx)}
              >
                <Undo2Icon aria-hidden />
              </Button>
            )}
            {tx.status === "UNMATCHED" && (
              <Button
                variant="ghost"
                className="text-on-surface-variant size-11"
                aria-label={`Bỏ qua giao dịch ${formatPrice(tx.amount)}`}
                title="Bỏ qua"
                onClick={() => t.openIgnore(tx)}
              >
                <BanIcon aria-hidden />
              </Button>
            )}
          </div>
        ),
    },
  ];

  return (
    <>
      <Panel
        title={
          t.data && t.data.unmatchedCount > 0
            ? `Giao dịch chuyển khoản (${t.data.unmatchedCount} chưa khớp)`
            : "Giao dịch chuyển khoản"
        }
        description="Thiếu tiền, sai nội dung hoặc đến sau khi đơn hết hạn sẽ nằm ở đây: gán vào đơn, hoàn tiền hoặc bỏ qua"
        flush
        actions={
          <SelectFilter
            label="Lọc theo trạng thái giao dịch"
            value={t.status}
            options={BANK_TX_FILTERS}
            onChange={t.changeStatus}
            className="w-full sm:w-48"
          />
        }
      >
        <DataTable
          caption="Giao dịch chuyển khoản SePay báo về"
          columns={columns}
          rows={t.data?.items}
          isFetching={t.isFetching && !t.data}
          isError={t.isError}
          onRetry={t.refetch}
          emptyText="Không có giao dịch nào"
        />
      </Panel>
      {t.data && (
        <Pagination pagination={t.data.pagination} isFetching={t.isFetching} onChange={t.setPage} />
      )}

      {t.matching && (
        <FormDialog
          title="Gán giao dịch vào đơn"
          description={`Giao dịch ${formatPrice(t.matching.amount)} · "${t.matching.content}". Số tiền phải đủ tổng đơn; phần thừa tự vào danh sách hoàn tiền.`}
          submitLabel="Xác nhận đã thanh toán"
          isSaving={t.isMatching}
          onSubmit={t.submitMatch}
          onClose={t.closeMatch}
          className="sm:max-w-md"
        >
          <FormField
            label="Mã đơn hàng"
            autoComplete="off"
            placeholder="VD: 261229123456"
            error={t.matchForm.formState.errors.orderCode?.message}
            {...t.matchForm.register("orderCode")}
          />
        </FormDialog>
      )}

      {t.noting && (
        <FormDialog
          title={t.noting.kind === "refund" ? "Hoàn tiền cho khách" : "Bỏ qua giao dịch"}
          description={
            t.noting.kind === "refund"
              ? `Giao dịch ${formatPrice(t.noting.tx.amount)} sẽ vào danh sách hoàn tiền. Dùng khi khách chuyển thiếu, chuyển trùng hoặc tiền về sau khi đơn đã hủy.`
              : `Giao dịch ${formatPrice(t.noting.tx.amount)} sẽ không gắn với đơn nào. Dùng khi tiền không phải của đơn hàng hoặc đã xử lý ngoài hệ thống.`
          }
          submitLabel={t.noting.kind === "refund" ? "Chuyển sang hoàn tiền" : "Bỏ qua giao dịch"}
          isSaving={t.isNoting}
          onSubmit={t.submitNote}
          onClose={t.closeNote}
          className="sm:max-w-md"
        >
          <FormField
            label="Lý do"
            autoComplete="off"
            error={t.ignoreForm.formState.errors.note?.message}
            {...t.ignoreForm.register("note")}
          />
        </FormDialog>
      )}
    </>
  );
}
