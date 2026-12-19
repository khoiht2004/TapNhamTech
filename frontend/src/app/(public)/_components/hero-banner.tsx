"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BANNERS } from "../_data/banners";
import { useHeroCarousel } from "../_hooks/use-hero-carousel";

/** Banner chính tự chuyển mỗi 5s (dừng khi hover/focus) */
export function HeroBanner() {
  const { current, goTo, next, prev, pauseProps } = useHeroCarousel(BANNERS.length);

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Chương trình khuyến mãi"
      className="group relative h-full min-h-90 overflow-hidden rounded-lg border border-outline-variant bg-inverse-surface"
      {...pauseProps}
    >
      {BANNERS.map((slide, i) => {
        const active = i === current;
        return (
          <div
            key={slide.title}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              "absolute inset-0 flex items-end transition-opacity duration-500",
              active ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0",
            )}
          >
            {/* Ảnh nền phủ kín + overlay tối dần xuống dưới để chữ luôn đọc được */}
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              placeholder="blur"
              sizes="(min-width: 1600px) 750px, (min-width: 1024px) 600px, 100vw"
              className="object-cover"
            />
            <div
              className="absolute inset-0 bg-linear-to-t from-inverse-surface via-inverse-surface/80 to-inverse-surface/20"
              aria-hidden
            />
            <div className="relative z-10 flex max-w-lg flex-col gap-3 p-6 pb-10 text-inverse-on-surface sm:p-8 sm:pb-12">
              <span className="sale-shimmer inline-flex w-fit items-center gap-1.5 rounded-sm bg-sale px-2.5 py-1 typo-label-md text-on-sale">
                {slide.badge}
              </span>
              {/* h1 duy nhất của trang nằm ở slide đầu */}
              {i === 0 ? (
                <h1 className="typo-headline-lg text-balance text-white">{slide.title}</h1>
              ) : (
                <h2 className="typo-headline-lg text-balance text-white">{slide.title}</h2>
              )}
              <p className="text-sm text-pretty">{slide.description}</p>
              <Button asChild className="mt-1 h-11 w-fit bg-surface-lowest px-6 text-primary hover:bg-surface-low">
                <Link href={slide.href}>
                  {slide.cta}
                  <ArrowRightIcon aria-hidden />
                </Link>
              </Button>
            </div>
          </div>
        );
      })}

      <div className="absolute top-4 right-4 z-20 flex gap-2">
        <CarouselArrow label="Banner trước" onClick={prev} icon={ChevronLeftIcon} />
        <CarouselArrow label="Banner tiếp theo" onClick={next} icon={ChevronRightIcon} />
      </div>

      <div className="absolute right-5 bottom-4 z-20 flex items-center gap-1.5">
        {BANNERS.map((slide, i) => (
          <button
            key={slide.title}
            type="button"
            aria-label={`Slide ${i + 1}`}
            aria-current={i === current}
            onClick={() => goTo(i)}
            className={cn(
              "h-2 cursor-pointer rounded-full transition-all",
              i === current ? "w-6 bg-sale" : "w-2 bg-inverse-on-surface/50 hover:bg-inverse-on-surface",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function CarouselArrow({ label, onClick, icon: Icon }: { label: string; onClick: () => void; icon: typeof ChevronLeftIcon }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-inverse-surface/75 text-inverse-on-surface opacity-90 transition-colors group-hover:opacity-100 hover:bg-primary"
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
