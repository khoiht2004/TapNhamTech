import { prisma } from "@src/lib/prisma.js";

const KEEP_DAYS = 90;

/** Xóa thông báo cũ hơn 90 ngày (trạng thái đã đọc xóa theo nhờ ON DELETE CASCADE) */
export async function cleanupNotifications() {
  const { count } = await prisma.notification.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - KEEP_DAYS * 86_400_000) } },
  });
  if (count > 0) console.log(`[cron] Cleanup ${count} notifications`);
}
