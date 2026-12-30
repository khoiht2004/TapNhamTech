import type { Prisma } from "@generated/prisma/client.js";

/**
 * Loại tài khoản không lưu trong DB mà suy ra từ vai trò:
 * có vai trò hệ thống ("Quản trị viên") = ADMIN, có vai trò khác = STAFF, không có vai trò = USER (khách hàng)
 */
export type AccountType = "ADMIN" | "STAFF" | "USER";

export const accountTypeOf = (roles: { isSystem: boolean }[]): AccountType =>
  roles.some((r) => r.isSystem) ? "ADMIN" : roles.length > 0 ? "STAFF" : "USER";

/** Điều kiện lọc user theo loại tài khoản */
export const ACCOUNT_WHERE = {
  ADMIN: { roles: { some: { role: { isSystem: true } } } },
  STAFF: { roles: { some: {} }, NOT: { roles: { some: { role: { isSystem: true } } } } },
  USER: { roles: { none: {} } },
  /** Nhân sự = ADMIN + STAFF */
  staff: { roles: { some: {} } },
} satisfies Record<string, Prisma.UserWhereInput>;

/** select lấy đủ để tính loại tài khoản */
export const accountTypeSelect = { roles: { select: { role: { select: { isSystem: true } } } } } as const;
export const accountTypeOfUser = (u: { roles: { role: { isSystem: boolean } }[] }) =>
  accountTypeOf(u.roles.map((r) => r.role));
