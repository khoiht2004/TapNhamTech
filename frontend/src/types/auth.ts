/** Suy ra từ vai trò: có vai trò "Quản trị viên" = ADMIN, có vai trò khác = STAFF, không có = USER */
export type AccountType = "ADMIN" | "STAFF" | "USER";

/** Khớp backend src/constants/permissions.ts. Nhãn hiển thị lấy qua GET /admin/roles/permissions */
export type Permission =
  | "dashboard.view"
  | "order.view"
  | "order.update_status"
  | "order.all_stores"
  | "product.view"
  | "product.edit"
  | "stock.adjust"
  | "stock.all_stores"
  | "category.manage"
  | "flash_sale.manage"
  | "coupon.manage"
  | "payment.manage"
  | "user.view"
  | "user.manage"
  | "role.manage"
  | "store.manage"
  | "queue.manage"
  | "audit.view";

/** GET /auth/me */
export type User = {
  id: string;
  email: string;
  accountType: AccountType;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  /** "YYYY-MM-DD" */
  birthday: string | null;
  gender: "MALE" | "FEMALE" | "OTHER" | null;
  /** ADMIN: mọi quyền; STAFF: hợp quyền các vai trò; USER: rỗng */
  permissions: Permission[];
  /** Chi nhánh nhân sự được gán */
  stores: { id: string; name: string }[];
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  /** Unix timestamp (giây) */
  expiredAt: number;
};

/** POST /auth/login */
export type LoginResponse = TokenPair & Pick<User, "id" | "email" | "accountType">;

/** POST /auth/register */
export type RegisterResponse = {
  message: string;
  id: string;
  email: string;
};
