export type Role = "ADMIN" | "STAFF" | "USER";

/** GET /auth/me */
export type User = {
  /** publicId (uuid) phía backend */
  id: string;
  email: string;
  role: Role;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
};

export type TokenPair = {
  accessToken: string;
  refreshToken: string;
  /** Unix timestamp (giây) */
  expiredAt: number;
};

/** POST /auth/login */
export type LoginResponse = TokenPair & Pick<User, "id" | "email" | "role">;

/** POST /auth/register */
export type RegisterResponse = {
  message: string;
  /** publicId (uuid) phía backend */
  id: string;
  email: string;
};
