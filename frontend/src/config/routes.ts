/** Tập trung toàn bộ đường dẫn, tránh hardcode string rải rác */
export const routes = {
  home: "/",
  product: (slug: string) => `/products/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
  search: (keyword: string) => `/search?q=${encodeURIComponent(keyword)}`,

  // Auth
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",

  // Private
  dashboard: "/dashboard",
} as const;
