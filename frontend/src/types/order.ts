import type { PurchaseLine } from "./cart";
import type { Pagination } from "./catalog";

export type DeliveryMethod = "HOME" | "STORE";
export type PaymentMethod = "COD" | "VNPAY" | "MOMO" | "BANK_TRANSFER";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type OrderStatus =
  "PENDING" | "CONFIRMED" | "PACKING" | "SHIPPING" | "DELIVERED" | "CANCELLED" | "RETURNED";

export type OrderFilter = "all" | "pending" | "processing" | "shipping" | "completed" | "cancelled";

export type CheckoutItem = { variantId: string; quantity: number };

/** GET /orders/stores */
export type Store = { id: string; name: string; street: string; ward: string; province: string };

/** GET /orders/coupons */
export type CouponOption = { code: string; description: string | null; minOrderValue: number };

type CheckoutSource = {
  /** Bỏ trống = toàn bộ giỏ hàng */
  items?: CheckoutItem[];
  couponCode?: string;
};

/** POST /orders/preview */
export type PreviewOrderBody = CheckoutSource & { deliveryMethod: DeliveryMethod };

export type OrderPreview = {
  /** Cửa hàng đủ hàng cho trọn đơn. Rỗng = hiện không đặt được */
  fulfillingStoreIds: string[];
  /** cartItemId = null khi mua ngay */
  items: (PurchaseLine & { cartItemId: string | null })[];
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  coupon: { code: string; description: string | null } | null;
  couponError: string | null;
};

export type DeliveryTarget =
  | { deliveryMethod: "HOME"; addressId: string }
  | { deliveryMethod: "STORE"; storeId: string; recipientName: string; phone: string };

/** POST /orders */
export type CreateOrderBody = CheckoutSource &
  DeliveryTarget & { paymentMethod: CheckoutPaymentMethod; note?: string; expectedTotal: number };

/** Phương thức khách chọn được lúc đặt hàng */
export type CheckoutPaymentMethod = "COD" | "BANK_TRANSFER";

/** POST /orders */
export type CreatedOrder = { id: string; code: string; paymentMethod: CheckoutPaymentMethod };

export type Order = {
  id: string;
  code: string;
  status: OrderStatus;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  total: number;
  note: string | null;
  cancelReason: string | null;
  couponCode: string | null;
  deliveryMethod: DeliveryMethod;
  storeName: string | null;
  recipientName: string;
  phone: string;
  province: string;
  district: string | null;
  ward: string;
  street: string;
  createdAt: string;
  payment: {
    method: PaymentMethod;
    status: PaymentStatus;
    /** Hạn chuyển khoản, null với COD */
    expiresAt: string | null;
    /** Chỉ có ở API admin */
    paymentCode?: string | null;
    paidAt?: string | null;
  } | null;
  items: {
    id: string;
    productName: string;
    variantName: string;
    imageUrl: string | null;
    unitPrice: number;
    quantity: number;
    /** null = sản phẩm đã ngừng bán */
    slug: string | null;
  }[];
};

/** GET /orders/:id */
export type OrderDetail = Order & {
  history: { id: string; status: OrderStatus; note: string | null; createdAt: string }[];
  /** Khoản shop đang/đã hoàn (đơn chuyển khoản bị hủy, chuyển dư) */
  refunds: { amount: number; status: "PENDING" | "DONE"; processedAt: string | null }[];
};

/** GET /orders */
export type OrderList = {
  items: Order[];
  pagination: Pagination;
  counts: Record<OrderFilter, number>;
  totalSpent: number;
};

export type OrderListParams = {
  status?: OrderFilter;
  search?: string;
  page?: number;
  limit?: number;
};
