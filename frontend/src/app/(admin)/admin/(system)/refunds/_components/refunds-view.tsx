"use client";

import Link from "next/link";
import { CheckIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { FormDialog } from "@/components/admin/form-dialog";
import { Panel } from "@/components/admin/panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { SelectFilter } from "@/components/common/select-filter";
import { FormField } from "@/components/form/form-field";
import { Button } from "@/components/ui/button";
import { REFUND_FILTERS, REFUND_STATUS } from "@/config/bank";
import type { RefundRequest } from "@/types";
import { formatDateTime } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useRefunds } from "../_hooks/use-refunds";

export function RefundsView() {
  const r = useRefunds();

  const columns: Column<RefundRequest>[] = [
    {
      header: "Tạo lúc",
      cell: (refund) => (
        <span className="text-xs tabular-nums">{formatDateTime(refund.createdAt)}</span>
      ),
    },
    {
      header: "Số tiền",
      cell: (refund) => (
        <span className="typo-title-sm tabular-nums">{formatPrice(refund.amount)}</span>
      ),
    },
    {
      header: "Lý do · Khách",
      cell: (refund) => (
        <span className="flex max-w-96 flex-col gap-0.5 whitespace-normal">
          <span>{refund.reason}</span>
          {refund.order && (
            <span className="text-on-surface-variant text-xs">
              <Link
                href={`/admin/orders?order=${refund.order.id}`}
                className="text-primary hover:underline"
              >
                Đơn #{refund.order.code}
              </Link>{" "}
              · {refund.order.recipientName} ·{" "}
              <a href={`tel:${refund.order.phone}`} className="tabular-nums hover:underline">
                {refund.order.phone}
              </a>
            </span>
          )}
          {refund.bankTransaction && (
            <span className="text-on-surface-variant font-mono text-xs break-words">
              CK: {refund.bankTransaction.content || "(trống)"}
              {refund.bankTransaction.referenceCode && ` · ${refund.bankTransaction.referenceCode}`}
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Trạng thái",
      cell: (refund) => (
        <span className="flex flex-col items-start gap-1">
          <StatusBadge status={REFUND_STATUS[refund.status]} />
          {refund.status === "DONE" && (
            <span className="text-on-surface-variant max-w-56 text-xs whitespace-normal">
              {refund.processedBy} · {refund.processedAt && formatDateTime(refund.processedAt)}
              {refund.note && <span className="block">{refund.note}</span>}
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (refund) =>
        refund.status === "PENDING" && (
          <Button variant="outline" className="h-11 px-4" onClick={() => r.openComplete(refund)}>
            <CheckIcon aria-hidden />
            Đã hoàn
          </Button>
        ),
    },
  ];

  return (
    <AdminPage title="Hoàn tiền">
      <Panel
        title={
          r.data && r.data.pendingCount > 0
            ? `Yêu cầu hoàn tiền (${r.data.pendingCount} đang chờ)`
            : "Yêu cầu hoàn tiền"
        }
        description="Sinh tự động khi hủy đơn đã chuyển khoản, khách chuyển dư, hoặc khi chuyển giao dịch chưa khớp sang hoàn tiền"
        flush
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SearchInput
              label="Tìm theo mã đơn hoặc nội dung chuyển khoản"
              placeholder="Mã đơn, nội dung CK..."
              value={r.keyword}
              onChange={r.changeKeyword}
              className="w-full sm:w-64"
            />
            <SelectFilter
              label="Lọc theo trạng thái hoàn tiền"
              value={r.status}
              options={REFUND_FILTERS}
              onChange={r.changeStatus}
              className="w-full sm:w-44"
            />
          </div>
        }
      >
        <DataTable
          caption="Yêu cầu hoàn tiền cho khách"
          columns={columns}
          rows={r.data?.items}
          isFetching={r.isFetching && !r.data}
          isError={r.isError}
          onRetry={r.refetch}
          emptyText="Không có yêu cầu hoàn tiền nào"
        />
      </Panel>
      {r.data && (
        <Pagination pagination={r.data.pagination} isFetching={r.isFetching} onChange={r.setPage} />
      )}

      {r.completing && (
        <FormDialog
          title="Xác nhận đã hoàn tiền"
          description={`Chuyển trả ${formatPrice(r.completing.amount)} cho khách xong rồi mới bấm. ${r.completing.order ? `Đơn #${r.completing.order.code} sẽ chuyển sang "Đã hoàn tiền".` : ""}`}
          submitLabel="Đã hoàn tiền"
          isSaving={r.isCompleting}
          onSubmit={r.submitComplete}
          onClose={r.closeComplete}
          className="sm:max-w-md"
        >
          <FormField
            label="Mã giao dịch hoàn / ghi chú"
            autoComplete="off"
            placeholder="VD: FT2612290001 chuyển về VCB của khách"
            error={r.form.formState.errors.note?.message}
            {...r.form.register("note")}
          />
        </FormDialog>
      )}
    </AdminPage>
  );
}
