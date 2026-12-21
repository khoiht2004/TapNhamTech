"use client";

import { EyeIcon, EyeOffIcon, PencilIcon, PlusIcon } from "lucide-react";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { PRODUCT_STATUS } from "@/config/admin-status";
import type { StoreBranch } from "@/types";
import { formatAddress } from "@/utils/address";
import { useBranches } from "../_hooks/use-branches";
import { BranchFormDialog } from "./branch-form-dialog";

export function BranchPanel() {
  const state = useBranches();

  const columns: Column<StoreBranch>[] = [
    { header: "Tên chi nhánh", cell: (b) => <span className="typo-title-sm">{b.name}</span> },
    {
      header: "Địa chỉ",
      cell: (b) => <span className="block min-w-52 whitespace-normal">{formatAddress(b)}</span>,
    },
    {
      header: "Trạng thái",
      cell: (b) => (
        <StatusBadge
          status={b.isActive ? { ...PRODUCT_STATUS.ACTIVE, label: "Đang mở" } : PRODUCT_STATUS.HIDDEN}
        />
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (b) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`Sửa ${b.name}`}
            title="Sửa"
            onClick={() => state.openEdit(b)}
          >
            <PencilIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`${b.isActive ? "Ẩn" : "Mở lại"} ${b.name}`}
            title={b.isActive ? "Ẩn chi nhánh" : "Mở lại"}
            disabled={state.isToggling}
            onClick={() => state.toggleActive(b)}
          >
            {b.isActive ? <EyeIcon aria-hidden /> : <EyeOffIcon aria-hidden />}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <Panel
      title="Chi nhánh"
      description="Hiện ở chân trang và ở bước chọn nơi nhận hàng khi thanh toán"
      flush
      actions={
        <Button variant="outline" className="h-11 px-3 text-primary" onClick={state.openCreate}>
          <PlusIcon aria-hidden />
          Thêm chi nhánh
        </Button>
      }
    >
      <DataTable
        caption="Danh sách chi nhánh"
        columns={columns}
        rows={state.branches}
        isFetching={state.isFetching}
        isError={state.isError}
        onRetry={state.retry}
        emptyText="Chưa có chi nhánh nào"
      />
      {state.editing !== undefined && <BranchFormDialog branch={state.editing} onClose={state.closeForm} />}
    </Panel>
  );
}
