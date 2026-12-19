import { Skeleton } from "@/components/ui/skeleton";

/** Khung chờ khớp bố cục thật để trang không nhảy khi dữ liệu về */
export function ProductDetailSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true" aria-label="Đang tải sản phẩm">
      <Skeleton className="h-9 w-72 rounded-lg" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-7">
          <Skeleton className="aspect-square w-full rounded-lg" />
          <div className="flex gap-2">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="size-20 rounded-sm" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-4 lg:col-span-5">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-20 w-full rounded-lg" />
          <Skeleton className="h-11 w-3/4" />
          <Skeleton className="h-11 w-2/3" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
    </div>
  );
}
