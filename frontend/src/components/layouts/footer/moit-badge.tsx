import { BadgeCheckIcon } from "lucide-react";

const badgeClass =
  "flex min-h-14 w-fit items-center gap-3 rounded-lg border-2 border-info bg-surface-lowest py-2 pr-4 pl-3 text-info";
export function MoitBadge() {
  return (
    <div className="flex flex-col gap-1">
      <div className={`${badgeClass} border-dashed`}>
        <BadgeCheckIcon className="size-8 shrink-0" aria-hidden />
        <span className="flex flex-col">
          <span className="typo-title-sm uppercase">Đã thông báo</span>
          <span className="text-xs font-medium">Bộ Công Thương</span>
        </span>
      </div>
    </div>
  );
}
