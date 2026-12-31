"use client";

import {
  CalendarClockIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { ProductThumb } from "@/components/common/product-thumb";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { FLASH_SALE_STATUS } from "@/config/admin-status";
import type { FlashSaleItem } from "@/types";
import { formatTime, formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useFlashSales } from "../_hooks/use-flash-sales";
import { FlashSaleFormDialog } from "./flash-sale-form-dialog";
import { FlashSaleItemDialog } from "./flash-sale-item-dialog";
import { FlashSaleList } from "./flash-sale-list";

const formatDateTime = (date: string) => `${formatTime(date)} ${formatVN(date)}`;

export function FlashSalesView() {
  const state = useFlashSales();
  const { selected, dialog, openDialog, closeDialog } = state;

  const columns: Column<FlashSaleItem>[] = [
    {
      header: "Sản phẩm",
      cell: (item) => (
        <div className="flex min-w-60 items-center gap-3">
          <ProductThumb url={item.thumbnailUrl} />
          <div className="flex min-w-0 flex-col">
            <span className="typo-title-sm line-clamp-2 whitespace-normal">{item.productName}</span>
            <span className="text-on-surface-variant text-xs">
              {item.variantName} · <span className="font-mono">{item.sku}</span>
            </span>
            {!item.isSelling && (
              <span className="text-destructive text-xs">Sản phẩm đang ẩn, khách không thấy</span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: "Giá gốc",
      cell: (item) => (
        <span className="text-on-surface-variant tabular-nums">{formatPrice(item.price)}</span>
      ),
    },
    {
      header: "Giá flash sale",
      cell: (item) => (
        <span className="flex flex-col tabular-nums">
          <span className="typo-title-sm text-tnt-secondary">{formatPrice(item.salePrice)}</span>
          <span className="text-on-surface-variant text-xs">
            -{Math.round((1 - item.salePrice / item.price) * 100)}%
          </span>
        </span>
      ),
    },
    {
      header: "Đã bán / Tổng suất",
      cell: (item) => (
        <div className="flex min-w-28 flex-col gap-1">
          <span className="tabular-nums">
            {item.soldCount} / {item.quantity}
          </span>
          <span className="bg-surface-high h-1.5 overflow-hidden rounded-full" aria-hidden>
            <span
              className="bg-sale block h-full rounded-full"
              style={{ width: `${(item.soldCount / item.quantity) * 100}%` }}
            />
          </span>
        </div>
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (item) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`Sửa giá sale của ${item.productName}`}
            title="Sửa giá, số suất"
            onClick={() => openDialog({ type: "item", item })}
          >
            <PencilIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            className="hover:text-destructive size-11"
            aria-label={`Gỡ ${item.productName} khỏi đợt sale`}
            title="Gỡ khỏi đợt sale"
            onClick={() => openDialog({ type: "remove", item })}
          >
            <Trash2Icon aria-hidden />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminPage
      title="Flash Sale"
      actions={
        <Button className="h-11 px-4" onClick={() => openDialog({ type: "sale", sale: null })}>
          <PlusIcon aria-hidden />
          Tạo đợt sale
        </Button>
      }
    >
      <div className="grid items-start gap-6 xl:grid-cols-[320px_minmax(0,1fr)]">
        <FlashSaleList
          sales={state.sales}
          selectedId={selected?.id}
          isError={state.isError}
          onRetry={state.retry}
          onSelect={state.select}
        />

        {selected && (
          <Panel
            title={selected.name}
            description={
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                <CalendarClockIcon className="size-4" aria-hidden />
                {formatDateTime(selected.startsAt)} đến {formatDateTime(selected.endsAt)}
                <StatusBadge status={FLASH_SALE_STATUS[selected.status]} />
              </span>
            }
            flush
            actions={
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  className="h-11 px-3"
                  disabled={state.isToggling}
                  onClick={state.toggleActive}
                >
                  {selected.isActive ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
                  {selected.isActive ? "Tạm dừng" : "Bật lại"}
                </Button>
                <Button
                  variant="outline"
                  className="h-11 px-3"
                  onClick={() => openDialog({ type: "sale", sale: selected })}
                >
                  <PencilIcon aria-hidden />
                  Sửa đợt
                </Button>
                <Button
                  className="h-11 px-3"
                  onClick={() => openDialog({ type: "item", item: null })}
                >
                  <PlusIcon aria-hidden />
                  Thêm sản phẩm
                </Button>
              </div>
            }
          >
            <DataTable
              caption={`Sản phẩm trong đợt ${selected.name}`}
              columns={columns}
              rows={selected.items}
              isFetching={state.isFetching}
              emptyText="Đợt này chưa có sản phẩm, bấm Thêm sản phẩm để bắt đầu"
            />
          </Panel>
        )}
      </div>

      {dialog?.type === "sale" && (
        <FlashSaleFormDialog
          sale={dialog.sale}
          onClose={closeDialog}
          onSaved={(id) => {
            state.select(id);
            closeDialog();
          }}
        />
      )}
      {dialog?.type === "item" && selected && (
        <FlashSaleItemDialog saleId={selected.id} item={dialog.item} onClose={closeDialog} />
      )}
      <ConfirmDialog
        open={dialog?.type === "remove"}
        title="Gỡ sản phẩm khỏi đợt sale?"
        description={
          dialog?.type === "remove" &&
          `${dialog.item.productName} sẽ bán lại với giá ${formatPrice(dialog.item.sellingPrice)}. Đơn đã đặt không bị ảnh hưởng.`
        }
        confirmLabel="Gỡ sản phẩm"
        isLoading={state.isRemoving}
        onConfirm={state.removeItem}
        onClose={closeDialog}
      />
    </AdminPage>
  );
}
