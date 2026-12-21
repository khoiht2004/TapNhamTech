"use client";

import { ClockIcon, HeadsetIcon, MailIcon, MapPinIcon, PhoneIcon, WrenchIcon } from "lucide-react";
import { BrandLogo } from "@/components/common/brand-logo";
import { Skeleton } from "@/components/ui/skeleton";
import { useStoreInfo } from "@/hooks/use-store-info";
import { formatAddress, getMapUrl } from "@/utils/address";
import { FooterSection, footerLinkClass } from "./footer-section";

/** Dữ liệu lấy từ trang quản trị "Thông tin cửa hàng" */
export function StoreContact() {
  const { info } = useStoreInfo();

  return (
    <div className="flex min-w-0 flex-col gap-3 sm:col-span-2 lg:col-span-1">
      <BrandLogo />
      {info ? (
        <>
          <ul className="grid gap-x-8 gap-y-3 text-sm text-on-surface-variant sm:max-lg:grid-cols-2">
            {info.stores.map((store) => (
              <li key={store.id} className="flex gap-2">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0">
                  <p className="font-semibold text-on-surface">{store.name}</p>
                  <p>{formatAddress(store)}</p>
                  <a
                    href={getMapUrl(store)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Chỉ đường tới ${store.name} (mở tab mới)`}
                    className="inline-flex min-h-11 items-center font-medium text-primary underline-offset-4 hover:underline lg:min-h-8"
                  >
                    Chỉ đường
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <a href={`mailto:${info.email}`} className={footerLinkClass}>
            <MailIcon className="size-4 shrink-0 text-primary" aria-hidden />
            <span className="min-w-0 wrap-break-word">{info.email}</span>
          </a>
        </>
      ) : (
        <Skeleton className="h-40 w-full" />
      )}
    </div>
  );
}

export function StoreHotlines() {
  const { info } = useStoreInfo();
  const hotlines = [
    { icon: PhoneIcon, label: "Gọi mua hàng", phone: info?.salesHotline },
    { icon: WrenchIcon, label: "Kỹ thuật & bảo hành", phone: info?.supportHotline },
    { icon: HeadsetIcon, label: "Khiếu nại", phone: info?.complaintHotline },
  ];

  return (
    <FooterSection title="Tổng đài hỗ trợ miễn phí">
      {info ? (
        <>
          <ul className="flex flex-col gap-1">
            {hotlines.map(({ icon: Icon, label, phone }) => (
              <li key={label}>
                <a
                  href={`tel:${phone?.replace(/[^\d+]/g, "")}`}
                  className="group flex min-h-11 items-center gap-2.5 text-on-surface-variant"
                >
                  <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="flex flex-col">
                    <span className="text-xs">{label}</span>
                    <strong className="typo-title-sm text-on-surface tabular-nums transition-colors group-hover:text-primary">
                      {phone}
                    </strong>
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <p className="flex gap-2.5 text-sm text-on-surface-variant">
            <ClockIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            <span>Mở cửa: {info.openingHours}</span>
          </p>
        </>
      ) : (
        <Skeleton className="h-40 w-full" />
      )}
    </FooterSection>
  );
}
