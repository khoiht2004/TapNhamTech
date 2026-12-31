/** Tập trung toàn bộ đường dẫn, tránh hardcode string rải rác */
export const routes = {
  home: "/",
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/categories/${slug}`,

  /** Có item = "Mua ngay" đúng món đó, không có = thanh toán cả giỏ hàng */
  payment: (item?: { variantId: string; quantity: number }) =>
    item
      ? `/payment?variant=${encodeURIComponent(item.variantId)}&qty=${item.quantity}`
      : "/payment",
  /** Thanh toán giỏ hàng với mã giảm giá điền sẵn */
  paymentWithCoupon: (code: string) => `/payment?coupon=${encodeURIComponent(code)}`,
  paymentSuccess: (orderId: string) => `/payment/success?order=${encodeURIComponent(orderId)}`,
  paymentTransfer: (orderId: string) => `/payment/transfer/${encodeURIComponent(orderId)}`,

  // Auth
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",

  // Private
  profile: "/profile",
  profileAddresses: "/profile/addresses",
  profileOrders: "/profile/orders",
  profileCoupons: "/profile/coupons",

  // Quản trị
  admin: "/admin",
  adminOrders: "/admin/orders",
  adminProducts: "/admin/products",
  adminQuickLookup: "/admin/quick-lookup",
  adminLowStock: "/admin/products?stock=low",
  adminOutOfStock: "/admin/products?stock=out",
  adminProductNew: "/admin/products/new",
  adminProduct: (id: string) => `/admin/products/${encodeURIComponent(id)}`,
  adminFlashSales: "/admin/flash-sales",
  adminCoupons: "/admin/coupons",
  adminStore: "/admin/store",
  adminUsers: "/admin/users",
  adminBank: "/admin/bank",
  adminChatbot: "/admin/chatbot",
  adminRefunds: "/admin/refunds",
  adminRoles: "/admin/roles",
  adminQueues: "/admin/queues",
  adminAuditLogs: "/admin/audit-logs",
} as const;
