import type { Role } from "@generated/prisma/enums.js";
import type { AccessTokenPayload } from "./jwt.js";

/** User đã đăng nhập, gắn vào req.auth.user */
export type AuthUser = {
  id: string;
  email: string;
  role: Role;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
};

export type AuthContext = {
  user: AuthUser;
  accessToken: string;
  payload: AccessTokenPayload;
};
