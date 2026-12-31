"use client";

import { ZapIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useGetPromoQuery } from "@/services/catalog.service";

/** Trái: mô tả đợt flash sale đang chạy (mới nhất). Không có đợt nào thì chỉ còn dòng giao hàng */
export function PromoBar() {
  const { data } = useGetPromoQuery();
  const text = data?.text;

  return (
    <div className="bg-primary text-on-primary py-2">
      <div className="container-page flex items-center justify-between gap-4">
        {text && (
          <p className="typo-label-md flex min-w-0 items-center gap-2">
            <ZapIcon className="size-4 shrink-0" aria-hidden />
            <span className="truncate">{text}</span>
          </p>
        )}
        <p className={cn("ml-auto shrink-0 text-xs", text && "hidden sm:block")}>
          Giao nhanh 2 giờ nội thành
        </p>
      </div>
    </div>
  );
}
