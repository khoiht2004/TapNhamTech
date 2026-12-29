import { z } from "zod";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { audit } from "@src/modules/audit/audit.js";
import { JobStatus } from "@src/types/job.js";
import { adminListBase, toPagination } from "../admin.schema.js";

const STATUSES = Object.values(JobStatus) as [string, ...string[]];

export const listQueuesQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", ...STATUSES]).default("all"),
  type: z.string().trim().max(64).optional(),
});
export type ListQueuesQuery = z.infer<typeof listQueuesQuerySchema>;

/** Trường nhạy cảm trong payload: không bao giờ trả ra ngoài */
const SECRET_KEYS = /(token|code|otp|password|secret)/i;

type Payload = Record<string, unknown> | null;

/** Parse payload JSON và che các trường nhạy cảm */
function maskPayload(raw: string): Payload {
  try {
    const data = JSON.parse(raw) as unknown;
    if (!data || typeof data !== "object") return null;
    return Object.fromEntries(
      Object.entries(data).map(([k, v]) => [
        k,
        SECRET_KEYS.test(k) ? "••••••" : v,
      ]),
    );
  } catch {
    return null;
  }
}

/**
 * Payload có orderId (publicId) → thêm orderCode, vì /admin/orders tìm theo mã đơn.
 * Đơn không còn tồn tại → orderCode: null. Gom 1 query cho cả trang.
 */
async function withOrderCodes(payloads: Payload[]): Promise<Payload[]> {
  const orderIds = payloads
    .map((p) => p?.orderId)
    .filter((id): id is string => typeof id === "string");
  if (orderIds.length === 0) return payloads;

  const orders = await prisma.order.findMany({
    where: { publicId: { in: orderIds } },
    select: { publicId: true, code: true },
  });
  const codeOf = new Map(orders.map((o) => [o.publicId, o.code]));

  return payloads.map((p) =>
    typeof p?.orderId === "string"
      ? { ...p, orderCode: codeOf.get(p.orderId) ?? null }
      : p,
  );
}

function parseInfo(raw: string | null): string | null {
  if (!raw) return null;
  try {
    const info = JSON.parse(raw) as { message?: string };
    return info.message ?? raw;
  } catch {
    return raw;
  }
}

class AdminQueuesService {
  async list({ status, type, page, limit }: ListQueuesQuery) {
    const where = {
      ...(status !== "all" && { status }),
      ...(type && { type }),
    };
    const [rows, total] = await Promise.all([
      prisma.queue.findMany({
        where,
        orderBy: { id: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.queue.count({ where }),
    ]);
    const payloads = await withOrderCodes(
      rows.map((j) => maskPayload(j.payload)),
    );

    return {
      items: rows.map((j, i) => ({
        id: j.publicId,
        type: j.type,
        status: j.status,
        attempts: j.attempts,
        isPriority: j.isPriority > 0,
        payload: payloads[i],
        error: parseInfo(j.info),
        runAt: j.runAt,
        createdAt: j.createdAt,
        updatedAt: j.updatedAt,
      })),
      pagination: toPagination(page, limit, total),
    };
  }

  async stats() {
    const groups = await prisma.queue.groupBy({
      by: ["status"],
      _count: { _all: true },
    });
    const count = (s: string) =>
      groups.find((g) => g.status === s)?._count._all ?? 0;
    const types = await prisma.queue.findMany({
      distinct: ["type"],
      select: { type: true },
    });
    return {
      pending: count(JobStatus.PENDING),
      inProgress: count(JobStatus.IN_PROGRESS),
      completed: count(JobStatus.COMPLETED),
      failed: count(JobStatus.FAILED),
      cancelled: count(JobStatus.CANCELLED),
      types: types.map((t) => t.type).sort(),
    };
  }

  /** Chỉ job failed → pending, đặt lại số lần thử. Điều kiện status trong UPDATE: bấm 2 lần chỉ 1 lần ăn */
  async retry(adminId: number, publicId: string) {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.queue.updateMany({
        where: { publicId, status: JobStatus.FAILED },
        data: { status: JobStatus.PENDING, attempts: 0, runAt: new Date() },
      });
      if (count === 0) throw AppError.conflict("Chỉ thử lại được job đang lỗi");
      const job = await tx.queue.findUniqueOrThrow({
        where: { publicId },
        select: { type: true },
      });
      await audit(tx, {
        actorId: adminId,
        action: "queue.retried",
        entityType: "queue",
        entityId: publicId,
        summary: `Thử lại job ${job.type}`,
      });
    });
  }

  /** Hủy job đang chờ hoặc đang lỗi (không xóa bản ghi) */
  async cancel(adminId: number, publicId: string) {
    await prisma.$transaction(async (tx) => {
      const { count } = await tx.queue.updateMany({
        where: {
          publicId,
          status: { in: [JobStatus.PENDING, JobStatus.FAILED] },
        },
        data: { status: JobStatus.CANCELLED },
      });
      if (count === 0)
        throw AppError.conflict("Chỉ hủy được job đang chờ hoặc đang lỗi");
      const job = await tx.queue.findUniqueOrThrow({
        where: { publicId },
        select: { type: true },
      });
      await audit(tx, {
        actorId: adminId,
        action: "queue.cancelled",
        entityType: "queue",
        entityId: publicId,
        summary: `Hủy job ${job.type}`,
      });
    });
  }
}

export const adminQueuesService = new AdminQueuesService();
