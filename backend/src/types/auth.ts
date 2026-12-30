import type { Gender } from "@generated/prisma/enums.js";
import type { AccountType } from "@src/modules/user/account-type.js";
import type { Permission } from "@src/constants/permissions.js";
import type { AccessTokenPayload } from "./jwt.js";

export type AuthStore = { id: number; publicId: string; name: string };

/**
 * User đã đăng nhập, gắn vào req.auth.user. CHỈ dùng phía server:
 * có `id` nội bộ (auto increment) để query/khóa ngoại cho nhanh.
 */
export type AuthUser = {
  id: number;
  publicId: string;
  email: string;
  /** Suy ra từ vai trò, không lưu trong DB */
  accountType: AccountType;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  /** "YYYY-MM-DD" */
  birthday: string | null;
  gender: Gender | null;
  /** ADMIN: mọi quyền; STAFF: hợp quyền các vai trò; USER: rỗng */
  permissions: Permission[];
  /** Chi nhánh nhân sự được gán */
  stores: AuthStore[];
};

/**
 * User trả về cho client: `id` là publicId (uuid),
 * KHÔNG bao giờ lộ id tự tăng ra ngoài (đoán được số lượng user, dò id kế tiếp).
 */
export type PublicUser = Omit<AuthUser, "id" | "publicId" | "stores"> & {
  id: string;
  stores: { id: string; name: string }[];
};

export const toPublicUser = ({ id: _id, publicId, stores, ...rest }: AuthUser): PublicUser => ({
  id: publicId,
  ...rest,
  stores: stores.map((s) => ({ id: s.publicId, name: s.name })),
});

export type AuthContext = {
  user: AuthUser;
  accessToken: string;
  payload: AccessTokenPayload;
};
