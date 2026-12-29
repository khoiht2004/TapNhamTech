import { prisma } from "@src/lib/prisma.js";
import {
  JobStatus,
  MAX_ATTEMPTS,
  RETRY_DELAYS_MIN,
  type JobPayloadMap,
  type JobStatusValue,
  type JobType,
} from "@src/types/job.js";
import type { Prisma } from "@generated/prisma/client.js";

type Db = Prisma.TransactionClient | typeof prisma;

class QueueService {
  /** Truyền `db` = tx để job chỉ được tạo khi transaction chính thành công */
  push<K extends JobType>(
    type: K,
    payload: JobPayloadMap[K],
    isPriority = 0,
    db: Db = prisma,
  ) {
    return db.queue.create({
      data: { type, payload: JSON.stringify(payload), isPriority },
    });
  }

  /**
   * Lấy job pending tới giờ chạy và "claim" nguyên tử:
   * chỉ worker nào update được status pending → in_progress mới được xử lý.
   * Tránh 2 worker cùng chạy 1 job. Mỗi lần claim tăng attempts.
   */
  async claimNextJob() {
    const job = await prisma.queue.findFirst({
      where: { status: JobStatus.PENDING, runAt: { lte: new Date() } },
      orderBy: [{ isPriority: "desc" }, { id: "asc" }],
    });
    if (!job) return null;

    const { count } = await prisma.queue.updateMany({
      where: { id: job.id, status: JobStatus.PENDING },
      data: { status: JobStatus.IN_PROGRESS, attempts: { increment: 1 } },
    });
    return count === 1 ? { ...job, attempts: job.attempts + 1 } : null;
  }

  updateStatus(id: number, status: JobStatusValue, info: string | null = null) {
    return prisma.queue.update({ where: { id }, data: { status, info } });
  }

  /**
   * Lỗi lần thứ `attempts`: còn lượt thì hẹn chạy lại (trả "retry"),
   * hết lượt thì đánh failed (trả "failed") để worker báo admin.
   */
  async markAttemptFailed(
    id: number,
    attempts: number,
    info: string,
  ): Promise<"retry" | "failed"> {
    if (attempts < MAX_ATTEMPTS) {
      const delayMin =
        RETRY_DELAYS_MIN[attempts - 1] ?? RETRY_DELAYS_MIN.at(-1)!;
      await prisma.queue.update({
        where: { id },
        data: {
          status: JobStatus.PENDING,
          info,
          runAt: new Date(Date.now() + delayMin * 60_000),
        },
      });
      return "retry";
    }
    await this.updateStatus(id, JobStatus.FAILED, info);
    return "failed";
  }
}

export const queueService = new QueueService();
