import { ChevronLeftIcon, ChevronRightIcon, EllipsisIcon, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Pagination } from "@/types";
import { getPageItems } from "@/utils/pagination";

type PaginationProps = {
  pagination: Pagination;
  isFetching?: boolean;
  onChange: (page: number) => void;
};

const number = new Intl.NumberFormat("vi-VN");

/** Chỉ có 1 trang thì không hiện. Mobile thay dãy số bằng "Trang x / y" */
export function Pagination({ pagination, isFetching, onChange }: PaginationProps) {
  const { page, limit, total, totalPages } = pagination;
  if (totalPages <= 1) return null;

  return (
    <nav
      aria-label="Phân trang"
      aria-busy={isFetching}
      className="flex flex-col items-center gap-3 lg:flex-row lg:justify-between"
    >
      <p aria-live="polite" className="text-sm text-on-surface-variant tabular-nums">
        Hiển thị{" "}
        <span className="font-semibold text-on-surface">
          {number.format((page - 1) * limit + 1)}–{number.format(Math.min(page * limit, total))}
        </span>{" "}
        trong {number.format(total)}
      </p>

      <div
        className={cn(
          "flex w-full items-center justify-between gap-1 transition-opacity sm:w-auto",
          isFetching && "opacity-60",
        )}
      >
        <StepButton label="Trang trước" icon={ChevronLeftIcon} isEnd={page <= 1} onClick={() => onChange(page - 1)} />

        <span className="text-sm font-semibold tabular-nums sm:hidden">
          Trang {page} / {totalPages}
        </span>
        <ul className="hidden items-center gap-1 sm:flex">
          {getPageItems(page, totalPages).map((item) => (
            <li key={item}>
              {typeof item === "number" ? (
                <Button
                  variant={item === page ? "default" : "ghost"}
                  className="h-11 min-w-11 px-2 tabular-nums"
                  aria-label={`Trang ${item}`}
                  aria-current={item === page ? "page" : undefined}
                  onClick={() => item !== page && onChange(item)}
                >
                  {item}
                </Button>
              ) : (
                <span className="flex size-11 items-center justify-center text-on-surface-variant">
                  <EllipsisIcon className="size-4" aria-hidden />
                </span>
              )}
            </li>
          ))}
        </ul>

        <StepButton
          label="Trang sau"
          icon={ChevronRightIcon}
          isEnd={page >= totalPages}
          onClick={() => onChange(page + 1)}
        />
      </div>
    </nav>
  );
}

type StepButtonProps = { label: string; icon: LucideIcon; isEnd: boolean; onClick: () => void };

/** aria-disabled thay cho disabled: bấm tới trang cuối thì nút vẫn giữ focus bàn phím */
function StepButton({ label, icon: Icon, isEnd, onClick }: StepButtonProps) {
  return (
    <Button
      variant="outline"
      className="size-11 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      aria-label={label}
      aria-disabled={isEnd}
      onClick={() => !isEnd && onClick()}
    >
      <Icon aria-hidden />
    </Button>
  );
}
