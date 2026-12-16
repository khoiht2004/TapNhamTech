"use client";

import { BadgeCheckIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBrandsQuery } from "@/services/catalog.service";
import type { Brand } from "@/types";

/** Mỗi bộ cần đủ dài để phủ kín khung, nếu không sẽ hở khoảng trống khi trượt */
const MIN_ITEMS_PER_SET = 10;

/**
 * Dải thương hiệu trượt vô hạn.
 * Track gồm 2 bộ giống hệt nhau; animation dịch track -50% (đúng 1 bộ) rồi lặp lại
 * → điểm đầu và điểm cuối trùng khít, mắt không thấy chỗ nối.
 */
export function BrandMarquee() {
  const { data: brands = [], isLoading } = useGetBrandsQuery();

  if (!isLoading && brands.length === 0) return null;

  // Ít thương hiệu → lặp lại cho đủ dài
  const repeat = Math.max(1, Math.ceil(MIN_ITEMS_PER_SET / Math.max(brands.length, 1)));
  const set = Array.from({ length: repeat }, () => brands).flat();
  // Thời gian tỉ lệ với số item → tốc độ trượt ổn định dù nhiều hay ít thương hiệu
  const duration = `${Math.max(set.length * 3, 20)}s`;

  return (
    <section
      aria-label="Thương hiệu phân phối chính hãng"
      className="flex items-center gap-4 overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest px-4 py-3.5"
    >
      <div className="flex shrink-0 items-center gap-1.5 border-r border-outline-variant pr-4">
        <BadgeCheckIcon className="size-4.5 text-primary" aria-hidden />
        <span className="hidden typo-label-md tracking-wider text-on-surface uppercase sm:inline">Đối tác</span>
      </div>

      {/* mask: mờ dần 2 mép cho item trượt vào/ra mượt */}
      <div className="group relative flex-1 overflow-hidden mask-x-from-90% mask-x-to-100%">
        {isLoading ? (
          <div className="flex gap-4">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-9 w-36 shrink-0 rounded-sm" />
            ))}
          </div>
        ) : (
          <ul
            className="flex w-max animate-marquee items-center group-hover:paused group-focus-within:paused"
            style={{ animationDuration: duration }}
          >
            {[0, 1].map((copy) =>
              set.map((brand, i) => <BrandChip key={`${copy}-${i}-${brand.id}`} brand={brand} hidden={copy === 1} />),
            )}
          </ul>
        )}
      </div>
    </section>
  );
}

function BrandChip({ brand, hidden }: { brand: Brand; hidden: boolean }) {
  return (
    <li
      aria-hidden={hidden || undefined}
      title={`${brand.productCount} sản phẩm`}
      className="mr-4 inline-flex shrink-0 items-center gap-2 rounded-sm border border-outline-variant bg-surface-low px-4 py-1.5 transition-colors hover:border-primary"
    >
      {brand.logoUrl ? (
        // Logo có thể đến từ nhiều host khác nhau → dùng <img> thường, khỏi khai báo remotePatterns
        // eslint-disable-next-line @next/next/no-img-element
        <img src={brand.logoUrl} alt="" className="size-6 rounded-sm object-contain" loading="lazy" />
      ) : (
        <span className="flex size-6 items-center justify-center rounded-sm bg-primary text-[11px] font-bold text-on-primary">
          {brand.name.slice(0, 2).toUpperCase()}
        </span>
      )}
      <span className="typo-label-lg whitespace-nowrap text-on-surface">{brand.name}</span>
    </li>
  );
}
