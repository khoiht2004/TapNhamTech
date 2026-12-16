import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config/routes";
import { APP_NAME, APP_TAGLINE } from "@/constants";
import { cn } from "@/lib/utils";

type BrandLogoProps = { compact?: boolean; className?: string };

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <Link href={routes.home} className={cn("flex shrink-0 items-center gap-2", className)}>
      <Image
        src="/logo.png"
        alt={`Logo ${APP_NAME}`}
        width={40}
        height={40}
        priority
        className="size-10 rounded-lg border border-outline-variant bg-surface-lowest object-contain p-0.5"
      />
      {!compact && (
        <span className="flex flex-col">
          <span className="typo-title-md leading-tight text-on-surface">{APP_NAME}</span>
          <span className="typo-label-md text-on-surface-variant">{APP_TAGLINE}</span>
        </span>
      )}
    </Link>
  );
}
