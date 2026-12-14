import { prisma } from "@src/lib/prisma.js";
import {
  JobStatus,
  type JobPayloadMap,
  type JobStatusValue,
  type JobType,
} from "@src/types/job.js";

class QueueService {
  push<K extends JobType>(type: K, payload: JobPayloadMap[K], isPriority = 0) {
    return prisma.queue.create({
      data: { type, payload: JSON.stringify(payload), isPriority },
    });
  }

  /**
   * Lấy job pending tiếp theo và "claim" nó một cách nguyên tử:
   * chỉ worker nào update được status pending → in_progress mới được xử lý.
   * Tránh 2 worker cùng chạy 1 job.
   */
  async claimNextJob() {
    const job = await prisma.queue.findFirst({
      where: { status: JobStatus.PENDING },
      orderBy: [{ isPriority: "desc" }, { id: "asc" }],
    });
    if (!job) return null;

    const { count } = await prisma.queue.updateMany({
      where: { id: job.id, status: JobStatus.PENDING },
      data: { status: JobStatus.IN_PROGRESS },
    });
    return count === 1 ? job : null;
  }

  updateStatus(id: number, status: JobStatusValue, info: string | null = null) {
    return prisma.queue.update({ where: { id }, data: { status, info } });
  }
}

export const queueService = new QueueService();
