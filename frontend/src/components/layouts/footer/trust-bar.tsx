import { BadgeCheckIcon, CreditCardIcon, RefreshCwIcon, TruckIcon } from "lucide-react";

const PILLARS = [
  { icon: BadgeCheckIcon, title: "Chính hãng 100%", text: "Đầy đủ VAT & CO/CQ" },
  { icon: TruckIcon, title: "Giao siêu tốc 2h", text: "Miễn phí đơn từ 500.000₫" },
  { icon: RefreshCwIcon, title: "Đổi mới 30 ngày", text: "Lỗi nhà sản xuất 1 đổi 1" },
  { icon: CreditCardIcon, title: "Trả góp 0% lãi suất", text: "Duyệt hồ sơ trong 5 phút" },
];

export function TrustBar() {
  return (
    <div className="border-b border-outline-variant bg-surface-low">
      <ul className="container-page grid grid-cols-2 gap-4 py-4 lg:grid-cols-4">
        {PILLARS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-3">
            <Icon className="size-6 shrink-0 text-primary" aria-hidden />
            <div>
              <p className="typo-title-sm text-on-surface">{title}</p>
              <p className="text-xs text-on-surface-variant">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
