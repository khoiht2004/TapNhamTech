"use client";

import {
  LockIcon,
  LockOpenIcon,
  PencilIcon,
  UserPlusIcon,
  UsersIcon,
  UserXIcon,
  BriefcaseIcon,
} from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { StatCard, StatGrid } from "@/components/admin/stat-card";
import { StatusBadge } from "@/components/admin/status-badge";
import { FilterPills } from "@/components/common/filter-pills";
import { Pagination } from "@/components/common/pagination";
import { SearchInput } from "@/components/common/search-input";
import { UserAvatar } from "@/components/common/user-avatar";
import { Button } from "@/components/ui/button";
import { ACTIVE_STATUS, ACCOUNT_TYPE_LABEL } from "@/config/admin-status";
import { useCan } from "@/hooks/use-can";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";
import type { AdminUser, AccountType, UserGroup } from "@/types";
import { formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useUsers } from "../_hooks/use-users";
import { UserFormDialog } from "./user-form-dialog";

const ROLE_STYLE: Record<AccountType, string> = {
  ADMIN: "bg-primary text-on-primary",
  STAFF: "bg-surface-variant text-primary",
  USER: "bg-surface-container text-on-surface",
};

export function UsersView() {
  const users = useUsers();
  const { list, data } = users;
  const stats = data?.stats;
  const { can } = useCan();
  const { user: me } = useCurrentUser();
  const canManage = can("user.manage");
  // Tài khoản Quản trị chỉ tài khoản Quản trị khác được sửa / khóa
  const canTouch = (u: AdminUser) =>
    canManage && (u.accountType !== "ADMIN" || me?.accountType === "ADMIN");

  const groups: { value: UserGroup; label: string; count?: number }[] = [
    { value: "all", label: "Tất cả", count: stats?.all },
    { value: "staff", label: "Nhân sự", count: stats?.staff },
    { value: "customer", label: "Khách hàng", count: stats?.customer },
    { value: "locked", label: "Đã khóa", count: stats?.locked },
  ];

  const columns: Column<AdminUser>[] = [
    {
      header: "Người dùng",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <UserAvatar user={u} className="size-9" />
          <div className="flex min-w-0 flex-col">
            <span className="typo-title-sm">
              {u.name ?? "Chưa có tên"}
              {users.isMe(u) && <span className="text-on-surface-variant font-normal"> (bạn)</span>}
            </span>
            <span className="text-on-surface-variant text-xs">{u.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: "Số điện thoại",
      cell: (u) => <span className="tabular-nums">{u.phone ?? "Chưa có"}</span>,
    },
    {
      header: "Vai trò",
      cell: (u) => (
        <div className="flex flex-col items-start gap-1">
          <span className={cn("typo-label-md rounded-full px-2.5 py-1", ROLE_STYLE[u.accountType])}>
            {ACCOUNT_TYPE_LABEL[u.accountType]}
          </span>
          {u.roles.some((r) => !r.isSystem) && (
            <span className="text-on-surface-variant text-xs">
              {u.roles
                .filter((r) => !r.isSystem)
                .map((r) => r.name)
                .join(", ")}
            </span>
          )}
          {u.stores.length > 0 && (
            <span className="text-on-surface-variant text-xs">
              Chi nhánh: {u.stores.map((st) => st.name).join(", ")}
            </span>
          )}
        </div>
      ),
    },
    {
      header: "Đã mua",
      cell: (u) => (
        <span className="flex flex-col tabular-nums">
          {formatPrice(u.totalSpent)}
          <span className="text-on-surface-variant text-xs">{u.orderCount} đơn hoàn thành</span>
        </span>
      ),
    },
    {
      header: "Ngày tham gia",
      cell: (u) => <span className="tabular-nums">{formatVN(u.createdAt)}</span>,
    },
    {
      header: "Trạng thái",
      cell: (u) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={u.isActive ? ACTIVE_STATUS.on : ACTIVE_STATUS.off} />
          {!u.isVerified && (
            <span className="text-on-surface-variant text-xs">Chưa xác thực email</span>
          )}
        </div>
      ),
    },
    {
      header: "Thao tác",
      hideHeader: true,
      className: "text-right",
      cell: (u) =>
        canTouch(u) && (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              className="size-11"
              aria-label={`Sửa tài khoản ${u.email}`}
              title="Sửa"
              onClick={() => users.openEdit(u)}
            >
              <PencilIcon aria-hidden />
            </Button>
            {!users.isMe(u) && (
              <Button
                variant="ghost"
                className="size-11"
                aria-label={`${u.isActive ? "Khóa" : "Mở khóa"} tài khoản ${u.email}`}
                title={u.isActive ? "Khóa" : "Mở khóa"}
                disabled={users.isToggling}
                onClick={() => users.toggleActive(u)}
              >
                {u.isActive ? <LockIcon aria-hidden /> : <LockOpenIcon aria-hidden />}
              </Button>
            )}
          </div>
        ),
    },
  ];

  return (
    <AdminPage
      title="Quản lý người dùng"
      actions={
        canManage && (
          <Button className="h-11 px-4" onClick={users.openCreate}>
            <UserPlusIcon aria-hidden />
            Thêm tài khoản
          </Button>
        )
      }
    >
      <StatGrid>
        <StatCard
          label="Tổng số tài khoản"
          value={stats && `${stats.all}`}
          hint={stats && `+${stats.newThisMonth} trong tháng này`}
          icon={UsersIcon}
          iconClassName="bg-surface-variant text-primary"
        />
        <StatCard
          label="Khách hàng"
          value={stats && `${stats.customer}`}
          icon={UserPlusIcon}
          iconClassName="bg-success-container text-success"
        />
        <StatCard
          label="Nhân sự"
          value={stats && `${stats.staff}`}
          icon={BriefcaseIcon}
          iconClassName="bg-secondary-container text-on-secondary-container"
        />
        <StatCard
          label="Tài khoản bị khóa"
          value={stats && `${stats.locked}`}
          icon={UserXIcon}
          iconClassName="bg-destructive/10 text-destructive"
        />
      </StatGrid>

      <Panel
        title="Danh sách tài khoản"
        flush
        actions={
          <div className="flex w-full flex-col gap-3 lg:w-auto lg:flex-row lg:items-center">
            <FilterPills
              label="Nhóm tài khoản"
              value={list.filter}
              options={groups}
              onChange={list.changeFilter}
            />
            <SearchInput
              label="Tìm tài khoản"
              placeholder="Tên, email, SĐT"
              value={list.keyword}
              onChange={list.changeKeyword}
              className="lg:w-60"
            />
          </div>
        }
      >
        <DataTable
          caption="Danh sách tài khoản"
          columns={columns}
          rows={data?.items}
          isFetching={users.isFetching}
          isError={users.isError}
          onRetry={users.retry}
          emptyText="Không có tài khoản phù hợp"
        />
      </Panel>
      {data && (
        <Pagination
          pagination={data.pagination}
          isFetching={users.isFetching}
          onChange={list.changePage}
        />
      )}

      {users.editing !== undefined && (
        <UserFormDialog
          user={users.editing}
          isMe={users.editing !== null && users.isMe(users.editing)}
          onClose={users.closeForm}
        />
      )}
      <ConfirmDialog
        open={Boolean(users.locking)}
        title="Khóa tài khoản này?"
        description={`${users.locking?.email} sẽ bị đăng xuất ngay và không đăng nhập lại được cho tới khi bạn mở khóa.`}
        confirmLabel="Khóa tài khoản"
        isLoading={users.isToggling}
        onConfirm={users.confirmLock}
        onClose={users.cancelLock}
      />
    </AdminPage>
  );
}
