import { prisma } from "@src/lib/prisma.js";

/** Xóa revoked token + refresh token đã hết hạn */
export async function cleanupExpiredTokens() {
  const where = { expiresAt: { lt: new Date() } };
  const [revoked, refresh] = await prisma.$transaction([
    prisma.revokedToken.deleteMany({ where }),
    prisma.refreshToken.deleteMany({ where }),
  ]);
  console.log(
    `[cron] Cleanup ${revoked.count} revoked + ${refresh.count} refresh tokens`,
  );
}
