import {
  CameraIcon,
  CpuIcon,
  HeadphonesIcon,
  LaptopIcon,
  LayoutGridIcon,
  type LucideIcon,
  MouseIcon,
  SmartphoneIcon,
  TvIcon,
  WatchIcon,
} from "lucide-react";

/** Icon cho danh mục cha (theo slug trong DB) */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  "dien-thoai-may-tinh-bang": SmartphoneIcon,
  "laptop-may-tinh": LaptopIcon,
  "am-thanh": HeadphonesIcon,
  "dong-ho-thiet-bi-deo": WatchIcon,
  "camera-may-anh": CameraIcon,
  "tivi-giai-tri": TvIcon,
  "linh-kien-may-tinh": CpuIcon,
  "phu-kien": MouseIcon,
};

export const getCategoryIcon = (slug: string) => CATEGORY_ICONS[slug] ?? LayoutGridIcon;
