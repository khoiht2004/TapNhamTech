"use client";

import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config/routes";
import { useStoreInfo } from "@/hooks/use-store-info";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  compact?: boolean;
  className?: string;
  /** Thay cho slogan của cửa hàng */
  tagline?: string;
};

export function BrandLogo({ compact = false, className, tagline }: BrandLogoProps) {
  const store = useStoreInfo();
  return (
    <Link href={routes.home} className={cn("flex min-h-11 min-w-0 items-center gap-2", className)}>
      <Image
        src="/logo.png"
        alt={compact ? `Logo ${store.name}` : ""}
        width={40}
        height={40}
        priority
        className="size-10 shrink-0 rounded-lg border border-outline-variant bg-surface-lowest object-contain p-0.5"
      />
      {!compact && (
        <span className="flex min-w-0 flex-col">
          <span className="truncate typo-title-md leading-tight text-on-surface">{store.name}</span>
          <span className="truncate typo-label-md text-on-surface-variant">{tagline ?? store.tagline}</span>
        </span>
      )}
    </Link>
  );
}
