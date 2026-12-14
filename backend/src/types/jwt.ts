export type AccessTokenPayload = {
  /** userId */
  sub: string;
  /** Unix timestamp (giây) */
  exp: number;
  iat?: number;
};
