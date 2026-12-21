import { Panel } from "@/components/admin/panel";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FLASH_SALE_STATUS } from "@/config/admin-status";
import { cn } from "@/lib/utils";
import type { FlashSale } from "@/types";
import { formatVN } from "@/utils/date";

type FlashSaleListProps = {
  sales?: FlashSale[];
  selectedId?: string;
  isError: boolean;
  onRetry: () => void;
  onSelect: (id: string) => void;
};

export function FlashSaleList({ sales, selectedId, isError, onRetry, onSelect }: FlashSaleListProps) {
  return (
    <Panel title="Các đợt sale" description="Trang chủ hiện đợt đang chạy sắp kết thúc nhất">
      {isError && (
        <div role="alert" className="flex flex-col items-center gap-3 py-6 text-sm text-on-surface-variant">
          Không tải được danh sách
          <Button variant="outline" className="h-11 px-5" onClick={onRetry}>
            Thử lại
          </Button>
        </div>
      )}
      {!sales && !isError && <Skeleton className="h-40" />}
      {sales?.length === 0 && (
        <p className="py-6 text-center text-sm text-on-surface-variant">Chưa có đợt nào, bấm Tạo đợt sale</p>
      )}
      <ul className="flex flex-col gap-2">
        {sales?.map((sale) => (
          <li key={sale.id}>
            <button
              type="button"
              aria-pressed={sale.id === selectedId}
              onClick={() => onSelect(sale.id)}
              className={cn(
                "flex w-full cursor-pointer flex-col items-start gap-2 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                sale.id === selectedId
                  ? "border-primary bg-surface-low ring-1 ring-primary"
                  : "border-outline-variant hover:border-primary",
              )}
            >
              <span className="typo-title-sm text-on-surface">{sale.name}</span>
              <span className="text-xs text-on-surface-variant tabular-nums">
                {formatVN(sale.startsAt)} đến {formatVN(sale.endsAt)} · {sale.items.length} sản phẩm
              </span>
              <StatusBadge status={FLASH_SALE_STATUS[sale.status]} />
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
