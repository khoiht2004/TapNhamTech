"use client";

import Link from "next/link";
import { TicketIcon } from "lucide-react";
import { FilterPills } from "@/components/common/filter-pills";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { routes } from "@/config/routes";
import type { UsableCoupon } from "@/types";
import { formatVN } from "@/utils/date";
import { formatPrice } from "@/utils/format";
import { useCoupons, type CouponTab } from "../_hooks/use-coupons";
import { CouponCard } from "./coupon-card";
import { SaveCouponForm } from "./save-coupon-form";

const TABS: { value: CouponTab; label: string }[] = [
  { value: "usable", label: "Có thể dùng" },
  { value: "used", label: "Đã sử dụng" },
  { value: "unavailable", label: "Hết hiệu lực" },
];

const EMPTY_TEXT: Record<CouponTab, string> = {
  usable: "Chưa có mã nào dùng được, nhập mã ở trên để lưu",
  used: "Bạn chưa dùng mã nào",
  unavailable: "Không có mã hết hiệu lực",
};

export function CouponsView() {
  const { wallet, isError, retry, tab, setTab, copy } = useCoupons();

  return (
    <>
      <section className="flex flex-col gap-5 rounded-lg border border-outline-variant bg-surface-lowest p-5 sm:p-6">
        <div className="flex flex-col gap-1">
          <h1 className="typo-headline-md text-on-surface">Kho coupon của tôi</h1>
          <p className="text-sm text-on-surface-variant">Lưu mã giảm giá để dùng khi thanh toán</p>
        </div>
        <SaveCouponForm onSaved={() => setTab("usable")} />
        <FilterPills
          label="Lọc coupon"
          value={tab}
          options={TABS.map((t) => ({ ...t, count: wallet?.[t.value].length }))}
          onChange={setTab}
        />
      </section>

      {isError && (
        <div role="alert" className="flex flex-col items-center gap-3 py-12 text-sm text-on-surface-variant">
          Không tải được kho coupon
          <Button variant="outline" className="h-11 px-5" onClick={retry}>
            Thử lại
          </Button>
        </div>
      )}

      {!wallet && !isError && (
        <div className="grid gap-4 xl:grid-cols-2">
          <Skeleton className="h-52 rounded-lg" />
          <Skeleton className="h-52 rounded-lg" />
        </div>
      )}

      {wallet && wallet[tab].length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-5 py-16 text-center">
          <TicketIcon className="size-10 text-on-surface-variant" aria-hidden />
          <p className="typo-title-md">{EMPTY_TEXT[tab]}</p>
        </div>
      )}

      {wallet && wallet[tab].length > 0 && (
        <ul className="grid gap-4 xl:grid-cols-2">
          {tab === "usable" &&
            wallet.usable.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                footer={<UsableFooter coupon={coupon} onCopy={() => copy(coupon.code)} />}
              />
            ))}
          {tab === "used" &&
            wallet.used.map((coupon) => (
              <CouponCard
                key={coupon.usageId}
                coupon={coupon}
                isMuted
                footer={
                  <>
                    <span>
                      Dùng ngày {formatVN(coupon.usedAt)} cho đơn <span className="font-mono">#{coupon.orderCode}</span>
                    </span>
                    <span className="font-semibold text-on-surface">Đã giảm {formatPrice(coupon.discountAmount)}</span>
                  </>
                }
              />
            ))}
          {tab === "unavailable" &&
            wallet.unavailable.map((coupon) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                isMuted
                footer={
                  <>
                    <span>HSD: {formatVN(coupon.endsAt)}</span>
                    <span className="font-semibold text-destructive">{coupon.reason}</span>
                  </>
                }
              />
            ))}
        </ul>
      )}
    </>
  );
}

function UsableFooter({ coupon, onCopy }: { coupon: UsableCoupon; onCopy: () => void }) {
  const { code, startsAt, endsAt, remainingUses, isUpcoming } = coupon;

  return (
    <>
      <span className="flex flex-col gap-0.5">
        <span>{isUpcoming ? `Dùng được từ ${formatVN(startsAt)}` : `HSD: ${formatVN(endsAt)}`}</span>
        {remainingUses > 1 && <span>Còn {remainingUses} lượt</span>}
      </span>
      <span className="flex gap-2">
        <Button variant="outline" className="h-11 px-4" onClick={onCopy} aria-label={`Sao chép mã ${code}`}>
          Sao chép
        </Button>
        {isUpcoming ? (
          <Button className="h-11 px-4" disabled>
            Chưa mở
          </Button>
        ) : (
          <Button className="h-11 px-4" asChild>
            <Link href={routes.paymentWithCoupon(code)} aria-label={`Dùng ngay mã ${code}`}>
              Dùng ngay
            </Link>
          </Button>
        )}
      </span>
    </>
  );
}
