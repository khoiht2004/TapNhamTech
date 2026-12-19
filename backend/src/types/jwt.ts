export type AccessTokenPayload = {
  /** publicId của user (KHÔNG dùng id tự tăng) */
  sub: string;
  /** Unix timestamp (giây) */
  exp: number;
  iat?: number;
  /** ID duy nhất của token */
  jti?: string;
};
