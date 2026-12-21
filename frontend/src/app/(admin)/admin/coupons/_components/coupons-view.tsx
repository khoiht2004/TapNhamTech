"use client";

import {
  BadgePercentIcon,
  CheckCircle2Icon,
  HandCoinsIcon,
  PauseIcon,
  PencilIcon,
  PlayIcon,
  PlusIcon,
  TicketIcon,
} from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { StatCard, StatGrid } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { SelectFilter } from "@/components/common/select-filter";
import { Button } from "@/components/ui/button";
import { COUPON_AUDIENCE_LABEL, COUPON_STATUS } from "@/config/admin-status";
import type { AdminCoupon, CouponFilter } from "@/types";
import { formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useCoupons } from "../_hooks/use-coupons";
import { CouponFormDialog } from "./coupon-form-dialog";

const FILTERS: { value: CouponFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "running", label: "Trong thời hạn" },
  { value: "upcoming", label: "Sắp diễn ra" },
  { value: "ended", label: "Đã kết thúc" },
  { value: "paused", label: "Tạm dừng" },
];

export function CouponsView() {
  const coupons = useCoupons();
  const { list, data } = coupons;

  const columns: Column<AdminCoupon>[] = [
    {
      header: "Mã coupon",
      cell: (c) => (
        <div className="flex min-w-44 flex-col">
          <span className="font-mono text-sm font-semibold text-primary">{c.code}</span>
          <span className="line-clamp-2 max-w-60 text-xs whitespace-normal text-on-surface-variant">
            {c.description}
          </span>
        </div>
      ),
    },
    {
      header: "Mức giảm",
      cell: (c) => (
        <span className="flex flex-col tabular-nums">
          <span className="typo-title-sm">{c.type === "PERCENT" ? `${c.value}%` : formatPrice(c.value)}</span>
          {c.maxDiscount !== null && (
            <span className="text-xs text-on-surface-variant">tối đa {formatPrice(c.maxDiscount)}</span>
          )}
        </span>
      ),
    },
    {
      header: "Điều kiện",
      cell: (c) => (
        <span className="flex flex-col tabular-nums">
          {c.minOrderValue > 0 ? `Đơn từ ${formatPrice(c.minOrderValue)}` : "Mọi đơn hàng"}
          <span className="text-xs text-on-surface-variant">{COUPON_AUDIENCE_LABEL[c.audience]}</span>
        </span>
      ),
    },
    {
      header: "Đã dùng",
      cell: (c) => (
        <span className="tabular-nums">
          {c.usedCount} / {c.usageLimit ?? "không giới hạn"}
        </span>
      ),
    },
    {
      header: "Thời hạn",
      cell: (c) => (
        <span className="flex flex-col tabular-nums">
          {formatVN(c.startsAt)}
          <span className="text-xs text-on-surface-variant">đến {formatVN(c.endsAt)}</span>
        </span>
      ),
    },
    { header: "Trạng thái", cell: (c) => <StatusBadge status={COUPON_STATUS[c.status]} /> },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`Sửa hoặc gia hạn mã ${c.code}`}
            title="Sửa, gia hạn"
            onClick={() => coupons.openEdit(c)}
          >
            <PencilIcon aria-hidden />
          </Button>
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`${c.isActive ? "Tạm dừng" : "Bật lại"} mã ${c.code}`}
            title={c.isActive ? "Tạm dừng" : "Bật lại"}
            disabled={coupons.isToggling}
            onClick={() => coupons.toggleActive(c)}
          >
            {c.isActive ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminPage
      title="Quản lý Coupon"
      actions={
        <Button className="h-11 px-4" onClick={coupons.openCreate}>
          <PlusIcon aria-hidden />
          Tạo mã giảm giá
        </Button>
      }
    >
      <StatGrid>
        <StatCard
          label="Tổng số mã"
          value={data && `${data.stats.total}`}
          icon={TicketIcon}
          iconClassName="bg-surface-variant text-primary"
        />
        <StatCard
          label="Trong thời hạn"
          value={data && `${data.stats.running}`}
          icon={CheckCircle2Icon}
          iconClassName="bg-success-container text-success"
        />
        <StatCard
          label="Lượt dùng tháng này"
          value={data && `${data.stats.usedThisMonth}`}
          icon={BadgePercentIcon}
          iconClassName="bg-secondary-container text-on-secondary-container"
        />
        <StatCard
          label="Tổng tiền đã giảm cho khách"
          value={data && formatPrice(data.stats.totalDiscount)}
          icon={HandCoinsIcon}
          iconClassName="bg-warning-container text-warning"
        />
      </StatGrid>

      <Panel
        title="Danh sách mã giảm giá"
        description={data && `${data.pagination.total} mã`}
        flush
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SearchInput
              label="Tìm coupon"
              placeholder="Mã hoặc mô tả"
              value={list.keyword}
              onChange={list.changeKeyword}
              className="sm:w-64"
            />
            <SelectFilter
              label="Lọc theo trạng thái"
              value={list.filter}
              options={FILTERS}
              onChange={list.changeFilter}
              className="sm:w-44"
            />
          </div>
        }
      >
        <DataTable
          caption="Danh sách mã giảm giá"
          columns={columns}
          rows={data?.items}
          isFetching={coupons.isFetching}
          isError={coupons.isError}
          onRetry={coupons.retry}
          emptyText="Không có mã phù hợp"
        />
      </Panel>
      {data && (
        <Pagination pagination={data.pagination} isFetching={coupons.isFetching} onChange={list.changePage} />
      )}

      {coupons.editing !== undefined && (
        <CouponFormDialog coupon={coupons.editing} onClose={coupons.closeForm} />
      )}
    </AdminPage>
  );
}
