import { ZapIcon } from "lucide-react";

export function PromoBar() {
  return (
    <div className="bg-primary py-2 text-on-primary">
      <div className="container-page flex items-center justify-between gap-4">
        <p className="flex items-center gap-2 truncate typo-label-md">
          <ZapIcon className="size-4 shrink-0" aria-hidden />
          Siêu sale công nghệ 12.12 — Giảm đến 25% linh kiện PC &amp; laptop · Mã TNTDEAL500
        </p>
        <p className="hidden shrink-0 text-xs sm:block">Giao nhanh 2 giờ nội thành</p>
      </div>
    </div>
  );
}
