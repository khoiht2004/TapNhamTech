import type { Gender, Role } from "@generated/prisma/enums.js";
import type { AccessTokenPayload } from "./jwt.js";

/**
 * User đã đăng nhập, gắn vào req.auth.user. CHỈ dùng phía server:
 * có `id` nội bộ (auto increment) để query/khóa ngoại cho nhanh.
 */
export type AuthUser = {
  id: number;
  publicId: string;
  email: string;
  role: Role;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  /** "YYYY-MM-DD" */
  birthday: string | null;
  gender: Gender | null;
};

/**
 * User trả về cho client: `id` là publicId (uuid),
 * KHÔNG bao giờ lộ id tự tăng ra ngoài (đoán được số lượng user, dò id kế tiếp).
 */
export type PublicUser = Omit<AuthUser, "id" | "publicId"> & { id: string };

export const toPublicUser = ({ id: _id, publicId, ...rest }: AuthUser): PublicUser => ({
  id: publicId,
  ...rest,
});

export type AuthContext = {
  user: AuthUser;
  accessToken: string;
  payload: AccessTokenPayload;
};
