import { HeadsetIcon, MailIcon, PhoneIcon, WrenchIcon } from "lucide-react";
import { BrandLogo } from "@/components/common/brand-logo";
import { TrustBar } from "./trust-bar";

const HOTLINES = [
  { icon: PhoneIcon, label: "Gọi mua hàng", phone: "1800 6868" },
  { icon: WrenchIcon, label: "Kỹ thuật & bảo hành", phone: "1800 6869" },
  { icon: HeadsetIcon, label: "Khiếu nại", phone: "1800 6870" },
];

const POLICIES = [
  "Chính sách bảo hành",
  "Chính sách đổi trả 30 ngày",
  "Hướng dẫn build PC & trả góp 0%",
  "Chính sách bảo mật thông tin",
];

const PAYMENTS = ["VNPay QR", "MoMo", "Visa/Master", "COD"];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-lowest">
      <TrustBar />
      <div className="container-page grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-3">
          <BrandLogo />
          <p className="text-xs text-balance text-on-surface-variant">
            Showroom: 268 Lý Thường Kiệt, Phường Diên Hồng, TP.HCM
          </p>
          <a
            href="mailto:hotro@tapnhamtech.vn"
            className="flex items-center gap-1.5 text-xs text-on-surface-variant hover:text-primary"
          >
            <MailIcon className="size-4 text-primary" aria-hidden />
            hotro@tapnhamtech.vn
          </a>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="typo-title-sm text-on-surface">Tổng đài hỗ trợ miễn phí</h3>
          {HOTLINES.map(({ icon: Icon, label, phone }) => (
            <p key={label} className="flex items-center gap-1.5 text-xs text-on-surface-variant">
              <Icon className="size-4 text-primary" aria-hidden />
              {label}: <strong className="text-on-surface tabular-nums">{phone}</strong>
            </p>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="typo-title-sm text-on-surface">Chính sách &amp; dịch vụ</h3>
          {POLICIES.map((policy) => (
            <span key={policy} className="text-xs text-on-surface-variant">
              {policy}
            </span>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h3 className="typo-title-sm text-on-surface">Thanh toán</h3>
          <div className="flex flex-wrap gap-1.5">
            {PAYMENTS.map((method) => (
              <span key={method} className="rounded-sm bg-surface-container px-2 py-1 typo-label-md">
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
