import { prisma } from "@src/lib/prisma.js";
import { JobStatus } from "@src/types/job.js";

const BATCH_SIZE = 500;
/** Job lỗi/đã hủy giữ lại để admin xem và thử lại */
const KEEP_FAILED_DAYS = 60;

/**
 * - Job đã xong: xóa (không cần giữ).
 * - Job failed/cancelled: chỉ xóa khi cũ hơn KEEP_FAILED_DAYS ngày.
 * Mỗi nhóm tối đa BATCH_SIZE bản ghi cũ nhất/lần chạy.
 */
export async function cleanupQueue() {
  const cutoff = new Date(Date.now() - KEEP_FAILED_DAYS * 86_400_000);
  const targets = await prisma.queue.findMany({
    where: {
      OR: [
        { status: JobStatus.COMPLETED },
        { status: { in: [JobStatus.FAILED, JobStatus.CANCELLED] }, updatedAt: { lt: cutoff } },
      ],
    },
    orderBy: { id: "asc" },
    take: BATCH_SIZE,
    select: { id: true },
  });

  if (targets.length === 0) return;

  const { count } = await prisma.queue.deleteMany({
    where: { id: { in: targets.map((t) => t.id) } },
  });
  console.log(`[cron] Cleanup ${count} queue jobs`);
}
