import { BanknoteIcon, LandmarkIcon } from "lucide-react";
import { FooterCategories } from "./footer-links";
import { FooterSection } from "./footer-section";
import { MoitBadge } from "./moit-badge";
import { StoreContact, StoreHotlines } from "./store-contact";
import { TrustBar } from "./trust-bar";

const POLICIES = [
  "Chính sách bảo hành",
  "Chính sách đổi trả 30 ngày",
  "Hướng dẫn build PC & trả góp 0%",
  "Chính sách bảo mật thông tin",
];

/** Khớp với 2 phương thức ở trang thanh toán */
const PAYMENTS = [
  { icon: BanknoteIcon, label: "Tiền mặt khi nhận hàng (COD)" },
  { icon: LandmarkIcon, label: "Chuyển khoản ngân hàng" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-outline-variant bg-surface-lowest">
      <TrustBar />

      <div className="container-page grid gap-x-8 gap-y-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_1.1fr_1.1fr_1.1fr]">
        <StoreContact />
        <StoreHotlines />
        <FooterCategories />
        <div className="flex flex-col gap-6 sm:max-lg:col-span-2 sm:max-lg:grid sm:max-lg:grid-cols-2 sm:max-lg:gap-8">
          <FooterSection title="Chính sách & dịch vụ">
            <ul className="flex flex-col gap-2.5 text-sm text-on-surface-variant">
              {POLICIES.map((policy) => (
                <li key={policy}>{policy}</li>
              ))}
            </ul>
          </FooterSection>
        </div>
      </div>

      <div className="border-t border-outline-variant">
        <div className="container-page flex flex-col gap-6 py-6 md:flex-row md:items-center md:justify-between md:gap-16">
          <FooterSection title="Phương thức thanh toán">
            <ul className="flex flex-wrap gap-2">
              {PAYMENTS.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-sm bg-surface-container px-3 py-2 typo-label-md text-on-surface"
                >
                  <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                  {label}
                </li>
              ))}
            </ul>
          </FooterSection>
          <MoitBadge />
        </div>
      </div>

      <div className="bg-primary text-on-primary">
        <p className="container-page py-4 pr-20 text-xs">© Đây là dự án cá nhân, không nhằm thu lợi nhuận từ người dùng.</p>
      </div>
    </footer>
  );
}
