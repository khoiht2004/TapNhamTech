"use client";

import { CheckIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import { Fragment } from "react";
import { BrandLogo } from "@/components/common/brand-logo";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";

const STEPS = ["Giỏ hàng", "Giao hàng & Thanh toán", "Xác nhận"];

export function CheckoutHeader() {
  // Trang /payment/success = bước cuối
  const current = usePathname() === routes.payment() ? 1 : 2;

  return (
    <header className="border-b border-outline-variant bg-surface-lowest">
      <div className="container-page flex items-center justify-between gap-4 py-3.5">
        <BrandLogo />
        <ol className="flex items-center gap-2 sm:gap-3" aria-label="Các bước đặt hàng">
          {STEPS.map((label, i) => {
            const isDone = i < current || (i === current && current === STEPS.length - 1);
            return (
              <Fragment key={label}>
                {i > 0 && (
                  <li
                    role="presentation"
                    className={cn("h-0.5 w-4 rounded-full sm:w-8", i <= current ? "bg-primary" : "bg-outline-variant")}
                  />
                )}
                <li className="flex items-center gap-2" aria-current={i === current ? "step" : undefined}>
                  <span
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full typo-label-md",
                      i <= current ? "bg-primary text-on-primary" : "bg-surface-container text-on-surface-variant",
                    )}
                  >
                    {isDone ? <CheckIcon className="size-4" aria-hidden /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "sr-only typo-label-lg md:not-sr-only",
                      i === current ? "text-primary" : "text-on-surface-variant",
                    )}
                  >
                    {label}
                  </span>
                </li>
              </Fragment>
            );
          })}
        </ol>
      </div>
    </header>
  );
}
