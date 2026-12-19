import { AwardIcon, ShieldIcon, TruckIcon, WrenchIcon, type LucideIcon } from "lucide-react";
import type { ProductDetail } from "@/types";

type Commitment = { icon: LucideIcon; iconClass: string; title: string; text: string };

/** Áp dụng chung toàn shop khi thông số sản phẩm không ghi số ngày đổi mới */
const DEFAULT_EXCHANGE_DAYS = "30";

/** Mỗi sản phẩm có thời hạn bảo hành riêng (12-60 tháng) nên đọc từ thông số, không ghi cứng */
export function getCommitments(specs: ProductDetail["specs"]): Commitment[] {
  const warranty = specs.find((s) => s.label.trim().toLowerCase() === "bảo hành")?.value ?? "";
  const months = warranty.match(/(\d+)\s*tháng/i)?.[1];
  const exchangeDays = warranty.match(/1 đổi 1 trong (?:vòng )?(\d+) ngày/i)?.[1] ?? DEFAULT_EXCHANGE_DAYS;

  return [
    {
      icon: AwardIcon,
      iconClass: "bg-success-container text-success",
      title: "Chính hãng 100% – Nguyên seal",
      text: "Đầy đủ hóa đơn VAT & CO/CQ. Hoàn tiền 200% nếu phát hiện hàng giả hoặc đã qua sử dụng.",
    },
    {
      icon: ShieldIcon,
      iconClass: "bg-success-container text-success",
      title: months ? `Bảo hành chính hãng ${months} tháng` : "Bảo hành chính hãng",
      text: `Lỗi 1 đổi 1 trong ${exchangeDays} ngày đầu. Hỗ trợ mượn thiết bị dự phòng trong thời gian chờ bảo hành.`,
    },
    {
      icon: WrenchIcon,
      iconClass: "bg-secondary-container text-on-secondary-container",
      title: "Miễn phí lắp đặt & vệ sinh trọn đời",
      text: "Hỗ trợ lắp đặt, cài đặt ban đầu và vệ sinh bụi định kỳ tại cửa hàng Tạp Nham Tech.",
    },
    {
      icon: TruckIcon,
      iconClass: "bg-surface-container text-primary",
      title: "Giao siêu tốc 2h · Đóng gói 3 lớp",
      text: "Miễn phí vận chuyển đơn từ 500.000₫. Kiểm tra ngoại quan & số serial trước khi thanh toán.",
    },
  ];
}
