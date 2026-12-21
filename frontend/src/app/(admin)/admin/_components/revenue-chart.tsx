"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Panel } from "@/components/admin/panel";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import type { DashboardOverview } from "@/types";
import { formatDayLabel } from "@/utils/date";
import { formatMillions, formatPrice } from "@/utils/format";

const CONFIG = { revenue: { label: "Doanh thu", color: "var(--primary)" } } satisfies ChartConfig;

type RevenueChartProps = { data?: DashboardOverview["chart"]; average: number };

export function RevenueChart({ data, average }: RevenueChartProps) {
  return (
    <Panel
      title="Doanh thu 7 ngày gần nhất"
      description="Tính theo ngày đặt, không gồm đơn đã hủy hoặc đã trả"
      actions={
        data && (
          <span className="rounded-sm bg-success-container px-2.5 py-1 typo-label-md text-success tabular-nums">
            Trung bình {formatMillions(average)}/ngày
          </span>
        )
      }
    >
      {!data ? (
        <Skeleton className="h-72" />
      ) : (
        <>
          <ChartContainer config={CONFIG} className="aspect-auto h-72 w-full" aria-hidden>
            <BarChart data={data} margin={{ top: 8, right: 0, bottom: 0, left: 0 }} accessibilityLayer={false}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="date" tickFormatter={formatDayLabel} tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis tickFormatter={formatMillions} tickLine={false} axisLine={false} width={52} tickCount={4} />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    labelFormatter={(_, payload) => formatDayLabel(String(payload[0]?.payload.date))}
                    formatter={(value, _name, item) => (
                      <span className="tabular-nums">
                        <strong className="font-semibold">{formatPrice(Number(value))}</strong> · {item.payload.orders}{" "}
                        đơn
                      </span>
                    )}
                  />
                }
              />
              <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ChartContainer>

          {/* Biểu đồ không đọc được bằng trình đọc màn hình → bảng số liệu tương đương */}
          <table className="sr-only">
            <caption>Doanh thu 7 ngày gần nhất</caption>
            <thead>
              <tr>
                <th scope="col">Ngày</th>
                <th scope="col">Doanh thu</th>
                <th scope="col">Số đơn</th>
              </tr>
            </thead>
            <tbody>
              {data.map((day) => (
                <tr key={day.date}>
                  <th scope="row">{formatDayLabel(day.date)}</th>
                  <td>{formatPrice(day.revenue)}</td>
                  <td>{day.orders}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Panel>
  );
}
