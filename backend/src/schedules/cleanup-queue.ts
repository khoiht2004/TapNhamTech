import { prisma } from "@src/lib/prisma.js";
import { JobStatus } from "@src/types/job.js";

const BATCH_SIZE = 100;

/** Dọn job đã xong/thất bại, mỗi lần tối đa BATCH_SIZE bản ghi cũ nhất */
export async function cleanupQueue() {
  const targets = await prisma.queue.findMany({
    where: { status: { in: [JobStatus.FAILED, JobStatus.COMPLETED] } },
    orderBy: { createdAt: "asc" },
    take: BATCH_SIZE,
    select: { id: true },
  });

  if (targets.length === 0) return;

  const { count } = await prisma.queue.deleteMany({
    where: { id: { in: targets.map((t) => t.id) } },
  });
  console.log(`[cron] Cleanup ${count} queue jobs`);
}
