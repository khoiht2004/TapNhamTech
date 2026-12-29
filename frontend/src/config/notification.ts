import {
  AlertTriangleIcon,
  LandmarkIcon,
  PackageXIcon,
  ShoppingBagIcon,
  type LucideIcon,
  Undo2Icon,
} from "lucide-react";
import type { NotificationType } from "@/types";

/** Icon + màu nền cho từng loại thông báo trong chuông admin */
export const NOTIFICATION_ICONS: Record<NotificationType, { icon: LucideIcon; className: string }> =
  {
    ORDER_CREATED: { icon: ShoppingBagIcon, className: "bg-primary/10 text-primary" },
    ORDER_CANCELLED_BY_CUSTOMER: {
      icon: PackageXIcon,
      className: "bg-destructive/10 text-destructive",
    },
    LOW_STOCK: { icon: AlertTriangleIcon, className: "bg-warning/15 text-warning" },
    JOB_FAILED: { icon: AlertTriangleIcon, className: "bg-destructive/10 text-destructive" },
    PAYMENT_RECEIVED: { icon: LandmarkIcon, className: "bg-success-container text-success" },
    REFUND_REQUESTED: { icon: Undo2Icon, className: "bg-warning/15 text-warning" },
  };
