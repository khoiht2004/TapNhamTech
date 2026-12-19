import Image from "next/image";
import Link from "next/link";
import { routes } from "@/config/routes";
import type { Order } from "@/types";
import { formatPrice } from "@/utils/format";

export function OrderItems({ items }: { items: Order["items"] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3">
          {item.imageUrl && (
            <Image
              src={item.imageUrl}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-sm border border-outline-variant bg-surface-lowest object-contain"
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {item.slug ? (
              <Link href={routes.product(item.slug)} className="line-clamp-2 typo-title-sm text-on-surface hover:text-primary">
                {item.productName}
              </Link>
            ) : (
              <span className="line-clamp-2 typo-title-sm text-on-surface">{item.productName}</span>
            )}
            <span className="text-xs text-on-surface-variant">
              {item.variantName} · SL: {item.quantity}
            </span>
          </div>
          <span className="shrink-0 typo-title-sm text-on-surface tabular-nums">
            {formatPrice(item.unitPrice * item.quantity)}
          </span>
        </li>
      ))}
    </ul>
  );
}
