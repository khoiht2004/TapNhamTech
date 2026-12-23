"use client";

import { Loader2Icon, SearchIcon } from "lucide-react";
import { ProductThumb } from "@/components/common/product-thumb";
import { Input } from "@/components/ui/input";
import { useHeaderSearch } from "@/hooks/use-header-search";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/utils/format";
import { splitHighlight } from "@/utils/highlight";

/** Ô tìm kiếm có danh sách gợi ý (mẫu combobox của WAI-ARIA) */
export function HeaderSearch() {
  const search = useHeaderSearch();
  const { items, activeIndex } = search;
  const status = search.isPending
    ? "Đang tìm..."
    : search.isError
      ? "Không tìm được, vui lòng thử lại"
      : items.length
        ? `${items.length} sản phẩm gợi ý`
        : `Không tìm thấy sản phẩm cho “${search.term}”`;

  return (
    <form role="search" onSubmit={search.onSubmit} onBlur={search.onBlur} className="relative flex w-full items-center">
      <SearchIcon className="pointer-events-none absolute left-3.5 size-5 text-on-surface-variant" aria-hidden />
      <Input
        type="search"
        role="combobox"
        aria-label="Tìm kiếm sản phẩm"
        aria-autocomplete="list"
        aria-expanded={search.isOpen}
        aria-controls={search.listId}
        aria-activedescendant={search.isOpen && activeIndex >= 0 ? search.optionId(activeIndex) : undefined}
        autoComplete="off"
        spellCheck={false}
        value={search.keyword}
        onChange={(e) => search.changeKeyword(e.target.value)}
        onFocus={search.open}
        onKeyDown={search.onKeyDown}
        placeholder="Tìm iPhone 18, laptop gaming, RTX 5070..."
        className="h-11 bg-surface-low pr-11 pl-11 focus-visible:bg-surface-lowest"
      />
      {search.isOpen && search.isPending && (
        <Loader2Icon className="absolute right-3.5 size-5 animate-spin text-on-surface-variant" aria-hidden />
      )}

      {/* Trình đọc màn hình đọc số kết quả mỗi khi danh sách đổi */}
      <p aria-live="polite" className="sr-only">
        {search.isOpen ? status : ""}
      </p>

      {search.isOpen && (
        <div className="absolute top-full right-0 left-0 z-50 mt-2 overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest shadow-lg">
          {items.length > 0 ? (
            <ul
              id={search.listId}
              role="listbox"
              aria-label="Sản phẩm gợi ý"
              className={cn("flex flex-col py-1.5 transition-opacity", search.isPending && "opacity-60")}
            >
              {items.map((product, index) => {
                const price = product.salePrice ?? product.price;
                return (
                  <li
                    key={product.id}
                    id={search.optionId(index)}
                    role="option"
                    aria-selected={index === activeIndex}
                    // Giữ focus ở ô nhập để không bị đóng trước khi click kịp chạy
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => search.setActiveIndex(index)}
                    onClick={() => search.select(product)}
                    className={cn(
                      "flex min-h-14 cursor-pointer items-center gap-3 px-3 py-2",
                      index === activeIndex && "bg-surface-low",
                    )}
                  >
                    <ProductThumb url={product.thumbnailUrl} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="line-clamp-2 text-sm text-on-surface">
                        {splitHighlight(product.name, search.term).map((part, i) =>
                          part.match ? (
                            <mark key={i} className="bg-transparent font-semibold text-primary">
                              {part.text}
                            </mark>
                          ) : (
                            part.text
                          ),
                        )}
                      </span>
                      <span className="flex items-baseline gap-2 text-xs tabular-nums">
                        <strong className="typo-title-sm text-primary">{formatPrice(price)}</strong>
                        {product.salePrice !== null && (
                          <s className="text-on-surface-variant">{formatPrice(product.price)}</s>
                        )}
                        {!product.inStock && <span className="text-destructive">Hết hàng</span>}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p id={search.listId} className="px-4 py-5 text-center text-sm text-on-surface-variant">
              {status}
            </p>
          )}
        </div>
      )}
    </form>
  );
}
