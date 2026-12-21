import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  /** Cột nút bấm: tên cột chỉ dành cho trình đọc màn hình */
  hideHeader?: boolean;
};

type DataTableProps<T extends { id: string }> = {
  /** Tên bảng cho trình đọc màn hình */
  caption: string;
  columns: Column<T>[];
  /** undefined = đang tải hoặc lỗi */
  rows?: T[];
  isFetching?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  emptyText: string;
};

const CELL = "px-3 first:pl-4 last:pr-4 sm:first:pl-6 sm:last:pr-6";
const SKELETON_ROWS = 5;

export function DataTable<T extends { id: string }>({
  caption,
  columns,
  rows,
  isFetching,
  isError,
  onRetry,
  emptyText,
}: DataTableProps<T>) {
  if (isError && !rows) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-12 text-sm text-on-surface-variant">
        Không tải được dữ liệu
        <Button variant="outline" className="h-11 px-5" onClick={onRetry}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div aria-busy={isFetching} className={cn("transition-opacity", isFetching && rows && "opacity-60")}>
      <Table>
        <TableCaption className="sr-only">{caption}</TableCaption>
        <TableHeader className="bg-surface-low">
          <TableRow className="hover:bg-transparent">
            {columns.map((column) => (
              <TableHead
                key={column.header}
                scope="col"
                className={cn(CELL, "h-11 typo-label-md text-on-surface-variant", column.className)}
              >
                {column.hideHeader ? <span className="sr-only">{column.header}</span> : column.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows?.map((row) => (
            <TableRow key={row.id}>
              {columns.map((column) => (
                <TableCell key={column.header} className={cn(CELL, "h-14", column.className)}>
                  {column.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
          {!rows &&
            Array.from({ length: SKELETON_ROWS }, (_, i) => (
              <TableRow key={i}>
                {columns.map((column) => (
                  <TableCell key={column.header} className={cn(CELL, "h-14", column.className)}>
                    <Skeleton className="h-4 w-full min-w-16" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          {rows?.length === 0 && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="py-12 text-center text-on-surface-variant">
                {emptyText}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
