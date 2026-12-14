export type Role = "ADMIN" | "USER";

/** GET /auth/me */
export type User = {
  id: string;
  email: string;
  role: Role;
  isVerified: boolean;
  name: string | null;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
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
  id: string;
  email: string;
};
