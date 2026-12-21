"use client";

import Link from "next/link";
import { BanknoteIcon, PackageXIcon, PlusIcon, ShoppingBagIcon, UsersIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { DataTable, type Column } from "@/components/admin/data-table";
import { Panel } from "@/components/admin/panel";
import { StatCard, StatGrid } from "@/components/admin/stat-card";
import { OrderStatusBadge } from "@/components/order/order-status-badge";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import type { AdminOrder } from "@/types";
import { formatPrice } from "@/utils/format";
import { summarizeItems } from "@/utils/order";
import { useDashboard } from "../_hooks/use-dashboard";
import { RevenueChart } from "./revenue-chart";
import { TopProducts } from "./top-products";

const ORDER_COLUMNS: Column<AdminOrder>[] = [
  { header: "Mã đơn", cell: (o) => <span className="font-mono text-[13px] text-primary">#{o.code}</span> },
  { header: "Khách hàng", cell: (o) => <span className="typo-title-sm">{o.recipientName}</span> },
  {
    header: "Sản phẩm chính",
    cell: (o) => <span className="line-clamp-1 max-w-72 whitespace-normal">{summarizeItems(o.items)}</span>,
  },
  { header: "Tổng tiền", cell: (o) => <span className="tabular-nums">{formatPrice(o.total)}</span> },
  { header: "Trạng thái", cell: (o) => <OrderStatusBadge status={o.status} /> },
];

export function DashboardView() {
  const { data, isError, retry, revenueChange, averageRevenue } = useDashboard();

  return (
    <AdminPage
      title="Tổng quan Dashboard"
      actions={
        <Button className="h-11 px-4" asChild>
          <Link href={routes.adminProductNew}>
            <PlusIcon aria-hidden />
            Thêm sản phẩm
          </Link>
        </Button>
      }
    >
      {isError ? (
        <div role="alert" className="flex flex-col items-center gap-3 py-20 text-sm text-on-surface-variant">
          Không tải được số liệu
          <Button variant="outline" className="h-11 px-5" onClick={retry}>
            Thử lại
          </Button>
        </div>
      ) : (
        <>
          <StatGrid>
            <StatCard
              label="Doanh thu tháng này"
              value={data && formatPrice(data.revenue.current)}
              hint={
                revenueChange === null
                  ? "Không tính đơn đã hủy, đã trả"
                  : `${revenueChange >= 0 ? "+" : ""}${revenueChange}% so với cả tháng trước`
              }
              icon={BanknoteIcon}
              iconClassName="bg-success-container text-success"
            />
            <StatCard
              label="Đơn hàng hôm nay"
              value={data && `${data.ordersToday} đơn`}
              hint={data && `${data.ordersToProcess} đơn đang chờ xử lý`}
              icon={ShoppingBagIcon}
              iconClassName="bg-surface-variant text-primary"
              href={routes.adminOrders}
            />
            <StatCard
              label="Khách hàng đang hoạt động"
              value={data && `${data.customers.total}`}
              hint={data && `+${data.customers.newThisWeek} khách mới trong 7 ngày`}
              icon={UsersIcon}
              iconClassName="bg-secondary-container text-on-secondary-container"
            />
            <StatCard
              label="Sản phẩm sắp hết hàng"
              value={data && `${data.lowStock} sản phẩm`}
              valueClassName="text-destructive"
              hint="Xem danh sách để nhập thêm"
              icon={PackageXIcon}
              iconClassName="bg-destructive/10 text-destructive"
              href={routes.adminLowStock}
            />
          </StatGrid>

          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <RevenueChart data={data?.chart} average={averageRevenue} />
            <TopProducts products={data?.topProducts} />
          </div>

          <Panel
            title="Đơn hàng mới nhất"
            flush
            actions={
              <Link
                href={routes.adminOrders}
                className="inline-flex min-h-11 items-center typo-label-lg text-primary hover:underline"
              >
                Xem tất cả đơn
              </Link>
            }
          >
            <DataTable
              caption="5 đơn hàng mới nhất"
              columns={ORDER_COLUMNS}
              rows={data?.recentOrders}
              emptyText="Chưa có đơn hàng nào"
            />
          </Panel>
        </>
      )}
    </AdminPage>
  );
}
