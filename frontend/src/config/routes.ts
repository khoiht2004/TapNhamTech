/** Tập trung toàn bộ đường dẫn, tránh hardcode string rải rác */
export const routes = {
  home: "/",

  // Auth
  login: "/login",
  register: "/register",
  verifyEmail: "/verify-email",

  // Private
  dashboard: "/dashboard",
} as const;

export type AppRoute = (typeof routes)[keyof typeof routes];
