/** Tập trung toàn bộ đường dẫn, tránh hardcode string rải rác */
export const routes = {
  home: "/",
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
  search: (keyword: string) => `/search?q=${encodeURIComponent(keyword)}`,

  /** Có item = "Mua ngay" đúng món đó, không có = thanh toán cả giỏ hàng */
  payment: (item?: { variantId: string; quantity: number }) =>
    item ? `/payment?variant=${encodeURIComponent(item.variantId)}&qty=${item.quantity}` : "/payment",
  paymentSuccess: (orderId: string) => `/payment/success?order=${encodeURIComponent(orderId)}`,

  // Auth
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",

  // Private
  profile: "/profile",
  profileAddresses: "/profile/addresses",
  profileOrders: "/profile/orders",
} as const;
