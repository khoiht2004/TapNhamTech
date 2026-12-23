import Link from "next/link";
import { Panel } from "@/components/admin/panel";
import { ProductThumb } from "@/components/common/product-thumb";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import type { DashboardOverview } from "@/types";
import { formatMillions } from "@/utils/format";

export function TopProducts({ products }: { products?: DashboardOverview["topProducts"] }) {
  return (
    <Panel title="Sản phẩm bán chạy nhất" description="30 ngày gần nhất">
      {!products && <Skeleton className="h-72" />}
      {products?.length === 0 && (
        <p className="py-10 text-center text-sm text-on-surface-variant">Chưa bán được sản phẩm nào</p>
      )}
      <ol className="flex flex-col divide-y divide-outline-variant">
        {products?.map((product) => (
          <li key={product.id}>
            <Link href={routes.adminProduct(product.id)} className="group flex items-center gap-3 py-2">
              <ProductThumb url={product.thumbnailUrl} />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate typo-title-sm text-on-surface group-hover:text-primary">{product.name}</span>
                <span className="text-xs text-on-surface-variant tabular-nums">Đã bán {product.sold}</span>
              </span>
              <span className="shrink-0 typo-title-sm text-primary tabular-nums">{formatMillions(product.revenue)}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}
