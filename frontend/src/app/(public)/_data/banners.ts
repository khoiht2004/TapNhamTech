import type { StaticImageData } from "next/image";
import banner1 from "../../../../public/banner-1.jpg";
import banner2 from "../../../../public/banner-2.jpg";
import banner3 from "../../../../public/banner-3.jpg";

export type Banner = {
  badge: string;
  /** Nhãn ngắn + tiêu đề rút gọn cho promo banner nhỏ */
  label: string;
  shortTitle: string;
  title: string;
  description: string;
  /** Static import → Next tự biết kích thước + tạo blur placeholder */
  image: StaticImageData;
  cta: string;
  href: string;
};

export const BANNERS: Banner[] = [
  {
    badge: "FLASH SALE CUỐI TUẦN · GIẢM ĐẾN 25%",
    label: "Flash sale",
    shortTitle: "Giảm đến 25% cuối tuần",
    title: "Nâng cấp PC & laptop chuẩn cấu hình 2026",
    description:
      "Bảo hành chính hãng, hỗ trợ trả góp 0% và giao siêu tốc 2 giờ tại TP.HCM & Hà Nội.",
    image: banner1,
    cta: "Săn deal ngay",
    href: "#flash-sale",
  },
  {
    badge: "BUILD PC GAMING · TẶNG TẢN NHIỆT AIO",
    label: "Linh kiện PC",
    shortTitle: "RTX 4070 Super giảm 2.5tr",
    title: "Combo RTX 4070 Super giảm sốc 2.5 triệu",
    description: "Miễn phí lắp đặt, đi dây gọn đẹp và stress-test 24h trước khi bàn giao.",
    image: banner2,
    cta: "Xem cấu hình",
    href: "#tat-ca-san-pham",
  },
  {
    badge: "ƯU ĐÃI SINH VIÊN · TRẢ GÓP 0%",
    label: "Laptop sinh viên",
    shortTitle: "Tặng balo + chuột không dây",
    title: "Laptop AI & Ultrabook giảm thêm 1.5 triệu",
    description: "Tặng kèm balo chống sốc, chuột không dây và cân màu màn hình trọn đời.",
    image: banner3,
    cta: "Khám phá laptop",
    href: "#tat-ca-san-pham",
  },
];

/** 2 banner nhỏ bên phải hero dùng banner 2 và 3 */
export const PROMO_BANNERS = BANNERS.slice(1, 3);
