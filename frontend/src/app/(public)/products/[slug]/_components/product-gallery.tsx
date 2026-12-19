"use client";

import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductDetail } from "@/types";
import { useGallery } from "../_hooks/use-gallery";

type ProductGalleryProps = { images: ProductDetail["images"]; name: string };

export function ProductGallery({ images, name }: ProductGalleryProps) {
  const { active, select, next, prev } = useGallery(images.length);
  const current = images[active];

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative aspect-square overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest">
        {current && (
          <Image
            key={current.id}
            src={current.url}
            alt={current.alt ?? name}
            fill
            priority
            sizes="(min-width: 8600px) 860px, (min-width: 1024px) 700px, 100vw"
            className="object-contain p-6 transition-transform duration-300 ease-surface group-hover:scale-[1.03] sm:p-10"
          />
        )}
        {images.length > 1 && (
          <>
            <GalleryArrow side="left" label="Ảnh trước" onClick={prev} />
            <GalleryArrow side="right" label="Ảnh tiếp theo" onClick={next} />
            <span className="absolute right-3 bottom-3 rounded-sm bg-inverse-surface/75 px-2 py-0.5 typo-label-md text-inverse-on-surface tabular-nums">
              {active + 1}/{images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <ul className="flex gap-2 overflow-x-auto pb-1" aria-label="Chọn ảnh sản phẩm">
          {images.map((img, i) => (
            <li key={img.id} className="shrink-0">
              <button
                type="button"
                onClick={() => select(i)}
                aria-label={`Xem ảnh ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block size-16 cursor-pointer overflow-hidden rounded-sm border-2 bg-surface-lowest transition-colors sm:size-20",
                  i === active ? "border-primary" : "border-outline-variant hover:border-outline",
                )}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-contain p-1.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GalleryArrow({ side, label, onClick }: { side: "left" | "right"; label: string; onClick: () => void }) {
  const Icon = side === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "absolute top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-outline-variant bg-surface-lowest/90 text-on-surface shadow-sm transition hover:bg-surface-lowest active:scale-95",
        side === "left" ? "left-3" : "right-3",
      )}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
