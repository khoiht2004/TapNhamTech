"use client";

import { useState } from "react";
import { EyeIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { DatePicker } from "@/components/common/date-picker";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { SelectFilter } from "@/components/common/select-filter";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ACCOUNT_TYPE_LABEL } from "@/config/admin-status";
import { AUDIT_ACTION_LABEL, AUDIT_GROUPS } from "@/config/audit-log";
import { useListFilter } from "@/hooks/use-list-filter";
import { useGetAuditLogsQuery } from "@/services/admin-ops.service";
import type { AuditLog } from "@/types";
import { formatDateTime, showValue } from "@/utils/date";

type Row = Omit<AuditLog, "id"> & { id: string };

export function AuditLogsView() {
  const list = useListFilter<string>("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewing, setViewing] = useState<Row | null>(null);

  const { data, isFetching, isError, refetch } = useGetAuditLogsQuery(
    {
      search: list.search,
      group: list.filter === "all" ? undefined : list.filter,
      from: from || undefined,
      to: to || undefined,
      page: list.page,
      limit: 10,
    },
    { refetchOnMountOrArgChange: true },
  );
  const rows: Row[] | undefined = data?.items.map((l) => ({ ...l, id: String(l.id) }));

  const columns: Column<Row>[] = [
    {
      header: "Thời gian",
      cell: (l) => <span className="text-xs tabular-nums">{formatDateTime(l.createdAt)}</span>,
    },
    {
      header: "Người làm",
      cell: (l) =>
        l.user ? (
          <span className="flex flex-col">
            <span className="typo-title-sm">{l.user.name ?? l.user.email}</span>
            <span className="text-on-surface-variant text-xs">
              {ACCOUNT_TYPE_LABEL[l.user.accountType]} · {l.user.email}
            </span>
          </span>
        ) : (
          <span className="text-on-surface-variant text-xs">Hệ thống / chưa đăng nhập</span>
        ),
    },
    {
      header: "Hành động",
      cell: (l) => (
        <span className="text-sm whitespace-nowrap">
          {AUDIT_ACTION_LABEL[l.action] ?? l.action}
        </span>
      ),
    },
    {
      header: "Nội dung",
      cell: (l) => (
        <span className="line-clamp-2 max-w-96 text-sm whitespace-normal">{l.summary}</span>
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (l) => (
        <Button
          variant="ghost"
          className="size-11"
          aria-label="Xem chi tiết"
          title="Xem chi tiết"
          onClick={() => setViewing(l)}
        >
          <EyeIcon aria-hidden />
        </Button>
      ),
    },
  ];

  const changeDate = (setter: (v: string) => void) => (value: string) => {
    setter(value);
    list.changePage(1);
  };

  return (
    <AdminPage title="Nhật ký thao tác">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_14rem_10rem_10rem]">
        <SearchInput
          label="Tìm trong nhật ký"
          placeholder="Tìm theo nội dung hoặc mã đối tượng"
          value={list.keyword}
          onChange={list.changeKeyword}
          className="sm:col-span-2 lg:col-span-1"
        />
        <SelectFilter
          label="Lọc theo nhóm hành động"
          value={list.filter}
          options={AUDIT_GROUPS}
          onChange={list.changeFilter}
        />
        <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-2">
          <DatePicker
            label="Từ ngày"
            placeholder="Từ ngày"
            value={from}
            maxDate={to || undefined}
            onChange={changeDate(setFrom)}
          />
          <DatePicker
            label="Đến ngày"
            placeholder="Đến ngày"
            value={to}
            minDate={from || undefined}
            onChange={changeDate(setTo)}
          />
        </div>
      </div>

      <Panel
        title="Lịch sử thao tác"
        description={data && `${data.pagination.total} bản ghi`}
        flush
      >
        <DataTable
          caption="Nhật ký thao tác"
          columns={columns}
          rows={rows}
          isFetching={isFetching}
          isError={isError}
          onRetry={() => void refetch()}
          emptyText="Không có bản ghi phù hợp"
        />
      </Panel>
      {data && (
        <Pagination
          pagination={data.pagination}
          isFetching={isFetching}
          onChange={list.changePage}
        />
      )}

      <Sheet open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-lg">
          {viewing && (
            <>
              <SheetHeader className="border-outline-variant border-b">
                <SheetTitle>{AUDIT_ACTION_LABEL[viewing.action] ?? viewing.action}</SheetTitle>
                <SheetDescription>{viewing.summary}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 overflow-y-auto p-4 text-sm">
                <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-2 break-all">
                  {/* Thời gian */}
                  <dt className="text-on-surface-variant">Thời gian</dt>
                  <dd className="tabular-nums">{formatDateTime(viewing.createdAt)}</dd>
                  {/* Người làm */}
                  <dt className="text-on-surface-variant">Người làm</dt>
                  <dd>{viewing.user ? `${viewing.user.name ?? ""}` : "Hệ thống"}</dd>
                  {/* Email */}
                  <dt className="text-on-surface-variant">Email</dt>
                  <dd>{viewing.user ? `${viewing.user.email}` : "Hệ thống"}</dd>
                  {/* Đối tượng */}
                  <dt className="text-on-surface-variant">Đối tượng</dt>
                  <dd className="font-mono text-xs">
                    {viewing.entityType}
                    {viewing.entityId && ` · ${viewing.entityId}`}
                  </dd>
                  {/* IP */}
                  <dt className="text-on-surface-variant">IP</dt>
                  <dd className="font-mono text-xs">{viewing.ip ?? "Không rõ"}</dd>
                  {/* Thiết bị */}
                  <dt className="text-on-surface-variant">Thiết bị</dt>
                  <dd className="text-xs">{viewing.userAgent ?? "Không rõ"}</dd>
                </dl>
                {viewing.changes && (
                  <div className="flex flex-col gap-2">
                    <p className="typo-label-md">Thay đổi</p>
                    <ul className="border-outline-variant divide-outline-variant divide-y rounded-lg border">
                      {Object.entries(viewing.changes).map(([field, [before, after]]) => (
                        <li key={field} className="flex flex-col gap-1 p-3">
                          <span className="font-mono text-xs">{field}</span>
                          <span className="text-xs break-all">
                            <span className="text-destructive line-through">
                              {showValue(before)}
                            </span>
                            {" → "}
                            <span className="text-success font-medium">{showValue(after)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AdminPage>
  );
}
