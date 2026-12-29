"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";
import {
  BanIcon,
  CheckCircle2Icon,
  ClockIcon,
  EyeIcon,
  Loader2Icon,
  RotateCcwIcon,
  XCircleIcon,
} from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { StatCard, StatGrid } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { Pagination } from "@/components/common/pagination";
import { SelectFilter } from "@/components/common/select-filter";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  JOB_LABEL,
  JOB_MAX_ATTEMPTS,
  JOB_STATUS,
  JOB_STATUS_FILTERS,
  toJobStatus,
} from "@/config/queue";
import {
  useCancelQueueJobMutation,
  useGetQueueStatsQuery,
  useGetQueuesQuery,
  useRetryQueueJobMutation,
} from "@/services/admin-ops.service";
import { getErrorMessage } from "@/services/base-query";
import { QUEUE_POLL_SCHEDULE } from "@/config/queue-poll";
import { usePollInterval } from "@/hooks/use-poll-interval";
import type { JobStatus, QueueJob } from "@/types";
import { formatDateTime } from "@/utils/date";

export function QueuesView() {
  const [status, setStatus] = useState<JobStatus | "all">(
    toJobStatus(useSearchParams().get("status")),
  );
  const [type, setType] = useState("all");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<QueueJob | null>(null);
  const [cancelling, setCancelling] = useState<QueueJob | null>(null);

  // Tự làm mới theo khung giờ khi tab đang mở
  const poll = {
    pollingInterval: usePollInterval(QUEUE_POLL_SCHEDULE),
    skipPollingIfUnfocused: true,
    refetchOnMountOrArgChange: true,
  };
  const { data, isFetching, isError, refetch } = useGetQueuesQuery(
    { status, type: type === "all" ? undefined : type, page, limit: 10 },
    poll,
  );
  const { data: stats } = useGetQueueStatsQuery(undefined, poll);
  const [retry, { isLoading: isRetrying }] = useRetryQueueJobMutation();
  const [cancel, { isLoading: isCancelling }] = useCancelQueueJobMutation();

  const doRetry = async (job: QueueJob) => {
    try {
      await retry(job.id).unwrap();
      toast.success("Đã đưa job vào hàng đợi chạy lại");
      setViewing(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thử lại được job"));
    }
  };
  const doCancel = async () => {
    if (!cancelling) return;
    try {
      await cancel(cancelling.id).unwrap();
      toast.success("Đã hủy job");
      setCancelling(null);
      setViewing(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không hủy được job"));
    }
  };

  const typeOptions = [
    { value: "all", label: "Tất cả loại job" },
    ...(stats?.types ?? []).map((t) => ({ value: t, label: JOB_LABEL[t] ?? t })),
  ];

  const columns: Column<QueueJob>[] = [
    {
      header: "Loại job",
      cell: (j) => (
        <span className="flex flex-col">
          <span className="typo-title-sm">{JOB_LABEL[j.type] ?? j.type}</span>
          <span className="text-on-surface-variant font-mono text-xs">{j.id}</span>
        </span>
      ),
    },
    {
      header: "Trạng thái",
      cell: (j) => <StatusBadge status={JOB_STATUS[j.status] ?? JOB_STATUS.pending} />,
    },
    {
      header: "Số lần thử",
      cell: (j) => (
        <span className="tabular-nums">
          {j.attempts}/{JOB_MAX_ATTEMPTS}
          {j.status === "pending" && j.attempts > 0 && (
            <span className="text-on-surface-variant block text-xs">
              Chạy lại lúc {formatDateTime(j.runAt)}
            </span>
          )}
        </span>
      ),
    },
    {
      header: "Lỗi gần nhất",
      cell: (j) => (
        <span className="text-destructive line-clamp-2 max-w-72 text-xs whitespace-normal">
          {j.error ?? ""}
        </span>
      ),
    },
    {
      header: "Tạo lúc",
      cell: (j) => <span className="text-xs tabular-nums">{formatDateTime(j.createdAt)}</span>,
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (j) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            className="size-11"
            aria-label={`Xem job ${j.id}`}
            title="Xem"
            onClick={() => setViewing(j)}
          >
            <EyeIcon aria-hidden />
          </Button>
          {j.status === "failed" && (
            <Button
              variant="ghost"
              className="size-11"
              aria-label={`Thử lại job ${j.id}`}
              title="Thử lại"
              disabled={isRetrying}
              onClick={() => void doRetry(j)}
            >
              <RotateCcwIcon aria-hidden />
            </Button>
          )}
          {(j.status === "failed" || j.status === "pending") && (
            <Button
              variant="ghost"
              className="text-destructive size-11"
              aria-label={`Hủy job ${j.id}`}
              title="Hủy"
              onClick={() => setCancelling(j)}
            >
              <BanIcon aria-hidden />
            </Button>
          )}
        </div>
      ),
    },
  ];

  const pick =
    <T,>(setter: (v: T) => void) =>
    (v: T) => {
      setter(v);
      setPage(1);
    };

  return (
    <AdminPage title="Hàng đợi (Queue)">
      <StatGrid className="lg:grid-cols-4">
        <StatCard label="Đang chờ" value={stats && String(stats.pending)} icon={ClockIcon} />
        <StatCard label="Đang chạy" value={stats && String(stats.inProgress)} icon={Loader2Icon} />
        <StatCard
          label="Đã xong (chưa dọn)"
          value={stats && String(stats.completed)}
          icon={CheckCircle2Icon}
        />
        <StatCard
          label="Lỗi"
          value={stats && String(stats.failed)}
          icon={XCircleIcon}
          valueClassName={stats && stats.failed > 0 ? "text-destructive" : undefined}
        />
      </StatGrid>

      <Panel
        title="Danh sách job"
        description="Job lỗi tự thử lại tối đa 5 lần (1, 5, 15, 30, 60 phút). Hết lượt sẽ báo admin qua chuông và email."
        flush
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <SelectFilter
              label="Lọc theo trạng thái"
              value={status}
              options={JOB_STATUS_FILTERS}
              onChange={pick(setStatus)}
              className="sm:w-48"
            />
            <SelectFilter
              label="Lọc theo loại job"
              value={type}
              options={typeOptions}
              onChange={pick(setType)}
              className="sm:w-52"
            />
          </div>
        }
      >
        <DataTable
          caption="Danh sách job trong hàng đợi"
          columns={columns}
          rows={data?.items}
          isFetching={isFetching && !data}
          isError={isError}
          onRetry={() => void refetch()}
          emptyText="Không có job nào"
        />
      </Panel>
      {data && (
        <Pagination pagination={data.pagination} isFetching={isFetching} onChange={setPage} />
      )}

      <Sheet open={Boolean(viewing)} onOpenChange={(open) => !open && setViewing(null)}>
        <SheetContent className="w-full gap-0 sm:max-w-lg">
          {viewing && (
            <>
              <SheetHeader className="border-outline-variant border-b">
                <SheetTitle>{JOB_LABEL[viewing.type] ?? viewing.type}</SheetTitle>
                <SheetDescription className="font-mono">{viewing.id}</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 overflow-y-auto p-4 text-sm">
                <dl className="grid grid-cols-[8rem_1fr] gap-x-3 gap-y-2">
                  <dt className="text-on-surface-variant">Trạng thái</dt>
                  <dd>
                    <StatusBadge status={JOB_STATUS[viewing.status] ?? JOB_STATUS.pending} />
                  </dd>
                  <dt className="text-on-surface-variant">Số lần thử</dt>
                  <dd className="tabular-nums">
                    {viewing.attempts}/{JOB_MAX_ATTEMPTS}
                  </dd>
                  <dt className="text-on-surface-variant">Tạo lúc</dt>
                  <dd className="tabular-nums">{formatDateTime(viewing.createdAt)}</dd>
                  <dt className="text-on-surface-variant">Cập nhật</dt>
                  <dd className="tabular-nums">{formatDateTime(viewing.updatedAt)}</dd>
                </dl>
                {viewing.error && (
                  <div className="flex flex-col gap-1">
                    <p className="typo-label-md">Lỗi gần nhất</p>
                    <pre className="bg-destructive/5 text-destructive rounded-lg p-3 text-xs whitespace-pre-wrap">
                      {viewing.error}
                    </pre>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <p className="typo-label-md">Dữ liệu (đã che thông tin nhạy cảm)</p>
                  <pre className="bg-surface-low rounded-lg p-3 text-xs whitespace-pre-wrap">
                    {JSON.stringify(viewing.payload, null, 2)}
                  </pre>
                </div>
                {(viewing.status === "failed" || viewing.status === "pending") && (
                  <div className="flex gap-2">
                    {viewing.status === "failed" && (
                      <Button
                        className="h-11 flex-1"
                        disabled={isRetrying}
                        onClick={() => void doRetry(viewing)}
                      >
                        <RotateCcwIcon aria-hidden />
                        Thử lại
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="text-destructive h-11 flex-1"
                      onClick={() => setCancelling(viewing)}
                    >
                      <BanIcon aria-hidden />
                      Hủy job
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={Boolean(cancelling)}
        title="Hủy job này?"
        description="Job sẽ không chạy nữa. Bản ghi vẫn được giữ để tra cứu."
        confirmLabel="Hủy job"
        isLoading={isCancelling}
        onConfirm={() => void doCancel()}
        onClose={() => setCancelling(null)}
      />
    </AdminPage>
  );
}
