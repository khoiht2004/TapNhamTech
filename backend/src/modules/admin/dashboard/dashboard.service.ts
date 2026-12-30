import { Prisma } from "@generated/prisma/client.js";
import { prisma } from "@src/lib/prisma.js";
import type { AuthUser } from "@src/types/auth.js";
import { ACCOUNT_WHERE } from "@src/modules/user/account-type.js";
import { adminOrdersService } from "@src/modules/admin/orders/orders.service.js";
import { stockFilter } from "@src/modules/admin/products/stock-filter.js";
import { vnDayStart, vnMonthStart, vnToday } from "@src/utils/vn-time.js";

const CHART_DAYS = 7;
const TOP_PRODUCT_DAYS = 30;

/** Doanh thu = tổng tiền các đơn chưa bị hủy/hoàn, tính theo ngày đặt */
const countedOrders = { status: { notIn: ["CANCELLED", "RETURNED"] } } satisfies Prisma.OrderWhereInput;

class DashboardService {
  async getOverview(actor: AuthUser) {
    const today = vnDayStart(vnToday());
    const thisMonth = vnMonthStart();
    const lastMonth = vnMonthStart(1);
    const customers = { ...ACCOUNT_WHERE.USER, isActive: true } satisfies Prisma.UserWhereInput;

    const [revenue, lastRevenue, ordersToday, toProcess, customerCount, newCustomers, lowStock, chart, topProducts, recent] =
      await Promise.all([
        this.sumRevenue({ gte: thisMonth }),
        this.sumRevenue({ gte: lastMonth, lt: thisMonth }),
        prisma.order.count({ where: { createdAt: { gte: today } } }),
        prisma.order.count({ where: { status: { in: ["PENDING", "CONFIRMED", "PACKING"] } } }),
        prisma.user.count({ where: customers }),
        prisma.user.count({ where: { ...customers, createdAt: { gte: vnDayStart(vnToday(6)) } } }),
        this.countLowStock(),
        this.getRevenueChart(),
        this.getTopProducts(),
        // Đơn gần đây theo phạm vi chi nhánh; không có quyền xem đơn thì để trống
        actor.permissions.includes("order.view")
          ? adminOrdersService.list(actor, { status: "all", page: 1, limit: 5 })
          : { items: [] },
      ]);

    return {
      revenue: { current: revenue, previous: lastRevenue },
      ordersToday,
      ordersToProcess: toProcess,
      customers: { total: customerCount, newThisWeek: newCustomers },
      lowStock,
      chart,
      topProducts,
      recentOrders: recent.items,
    };
  }

  private async sumRevenue(createdAt: Prisma.DateTimeFilter) {
    const { _sum } = await prisma.order.aggregate({ where: { ...countedOrders, createdAt }, _sum: { total: true } });
    return Number(_sum.total ?? 0);
  }

  private countLowStock() {
    return prisma.product.count({ where: { status: "ACTIVE", ...stockFilter.low } });
  }

  private async getRevenueChart() {
    const days = Array.from({ length: CHART_DAYS }, (_, i) => vnToday(CHART_DAYS - 1 - i));
    const rows = await prisma.$queryRaw<{ day: string; revenue: unknown; orders: bigint }[]>`
      SELECT DATE_FORMAT(DATE_ADD(created_at, INTERVAL 7 HOUR), '%Y-%m-%d') AS day, SUM(total) AS revenue, COUNT(*) AS orders
      FROM orders
      WHERE created_at >= ${vnDayStart(days[0]!)} AND status NOT IN ('CANCELLED', 'RETURNED')
      GROUP BY day`;
    const byDay = new Map(rows.map((r) => [r.day, r]));
    return days.map((date) => ({
      date,
      revenue: Number(byDay.get(date)?.revenue ?? 0),
      orders: Number(byDay.get(date)?.orders ?? 0),
    }));
  }

  private async getTopProducts() {
    const rows = await prisma.$queryRaw<{ id: string; name: string; thumb: string | null; sold: unknown; revenue: unknown }[]>`
      SELECT p.public_id AS id, p.name, p.thumbnail_url AS thumb,
             SUM(oi.quantity) AS sold, SUM(oi.quantity * oi.unit_price) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id AND o.status NOT IN ('CANCELLED', 'RETURNED')
      JOIN product_variants v ON v.id = oi.variant_id
      JOIN products p ON p.id = v.product_id
      WHERE o.created_at >= ${vnDayStart(vnToday(TOP_PRODUCT_DAYS - 1))}
      GROUP BY p.id, p.public_id, p.name, p.thumbnail_url
      ORDER BY sold DESC, revenue DESC
      LIMIT 5`;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      thumbnailUrl: r.thumb,
      sold: Number(r.sold),
      revenue: Number(r.revenue),
    }));
  }
}

export const dashboardService = new DashboardService();
