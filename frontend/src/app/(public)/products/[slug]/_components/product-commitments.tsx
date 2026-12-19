import { ShieldCheckIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductDetail } from "@/types";
import { getCommitments } from "../_data/commitments";

export function ProductCommitments({ specs }: { specs: ProductDetail["specs"] }) {
  return (
    <section
      aria-labelledby="commitments-title"
      className="overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest"
    >
      <div className="flex items-center gap-2 border-b border-outline-variant bg-surface-low px-5 py-3">
        <ShieldCheckIcon className="size-5 shrink-0 text-primary" aria-hidden />
        <h2 id="commitments-title" className="typo-title-md text-on-surface">
          Cam kết & Bảo hành sản phẩm
        </h2>
      </div>
      <ul className="flex flex-col gap-4 p-5">
        {getCommitments(specs).map(({ icon: Icon, iconClass, title, text }) => (
          <li key={title} className="flex items-start gap-3">
            <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-sm", iconClass)}>
              <Icon className="size-4" aria-hidden />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h3 className="typo-title-sm text-on-surface">{title}</h3>
              <p className="text-xs leading-relaxed text-pretty text-on-surface-variant">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
