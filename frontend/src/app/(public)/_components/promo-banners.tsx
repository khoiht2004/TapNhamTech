import Image from "next/image";
import Link from "next/link";
import { PROMO_BANNERS } from "../_data/banners";

export function PromoBanners() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
      {PROMO_BANNERS.map((banner) => (
        <Link
          key={banner.label}
          href={banner.href}
          className="group relative flex min-h-40 flex-1 items-end overflow-hidden rounded-lg border border-outline-variant bg-inverse-surface"
        >
          <Image
            src={banner.image}
            alt=""
            fill
            placeholder="blur"
            sizes="(min-width: 1600px) 370px, (min-width: 1024px) 300px, 50vw"
            className="object-cover transition-transform duration-220 ease-surface group-hover:scale-105"
          />
          <div
            className="absolute inset-0 bg-linear-to-t from-inverse-surface via-inverse-surface/85 to-inverse-surface/25"
            aria-hidden
          />
          <div className="relative z-10 p-4 text-inverse-on-surface">
            <span className="typo-label-md uppercase">{banner.label}</span>
            <h2 className="line-clamp-2 typo-title-md text-white">{banner.shortTitle}</h2>
          </div>
        </Link>
      ))}
    </div>
  );
}
