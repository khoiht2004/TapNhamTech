/** Tập trung toàn bộ đường dẫn, tránh hardcode string rải rác */
export const routes = {
  home: "/",
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
  search: (keyword: string) => `/search?q=${encodeURIComponent(keyword)}`,

  checkout: "/checkout",

  // Auth
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",

  // Private
  profile: "/profile",
} as const;
