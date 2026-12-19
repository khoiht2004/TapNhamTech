"use client";

import { ChevronDownIcon, Loader2Icon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useProductReviews, useReviewPage } from "../_hooks/use-product-reviews";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" });

export function ProductReviews({ slug, total }: { slug: string; total: number }) {
  const { pages, hasMore, isFetching, loadMore } = useProductReviews(slug);

  if (total === 0) {
    return (
      <p className="py-8 text-center text-sm text-on-surface-variant">
        Sản phẩm chưa có đánh giá. Đánh giá chỉ mở cho khách đã nhận hàng.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-col divide-y divide-outline-variant">
        {pages.map((page) => (
          <ReviewPage key={page} slug={slug} page={page} />
        ))}
      </ul>
      {hasMore && (
        <Button variant="outline" className="h-11 self-center px-6" onClick={loadMore} disabled={isFetching}>
          {isFetching ? <Loader2Icon className="animate-spin" /> : <ChevronDownIcon aria-hidden />}
          Xem thêm đánh giá
        </Button>
      )}
    </div>
  );
}

function ReviewPage({ slug, page }: { slug: string; page: number }) {
  const { data, isLoading } = useReviewPage(slug, page);

  if (isLoading) {
    return (
      <li className="flex flex-col gap-2 py-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-4 w-full" />
      </li>
    );
  }

  return data?.items.map((review) => (
    <li key={review.id} className="flex flex-col gap-2 py-4 first:pt-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="typo-title-sm text-on-surface">{review.author}</span>
          <span className="rounded-sm bg-success-container px-1.5 py-0.5 text-[11px] font-medium text-success">
            Đã mua hàng
          </span>
          <span className="text-xs text-on-surface-variant">Phân loại: {review.variantName}</span>
        </div>
        <time dateTime={review.createdAt} className="text-xs text-on-surface-variant tabular-nums">
          {dateFormat.format(new Date(review.createdAt))}
        </time>
      </div>
      <Stars value={review.rating} />
      {review.content && <p className="text-sm text-pretty text-on-surface">{review.content}</p>}
    </li>
  ));
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex gap-0.5", className)} role="img" aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn("size-4", star <= Math.round(value) ? "fill-sale text-sale" : "text-outline-variant")}
          aria-hidden
        />
      ))}
    </span>
  );
}
