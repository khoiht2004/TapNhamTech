import type { Prisma } from "@generated/prisma/client.js";
import { prisma } from "@src/lib/prisma.js";
import { getRequestContext } from "@src/middlewares/request/request-context.js";

type Db = Prisma.TransactionClient | typeof prisma;

export type AuditEntry = {
  /** Bỏ trống = người đang đăng nhập của request hiện tại; null = hệ thống */
  actorId?: number | null;
  /** vd: order.status_changed */
  action: string;
  entityType: string;
  entityId?: string | null;
  /** Câu tiếng Việt ngắn, hiện thẳng trên trang audit */
  summary: string;
  changes?: Record<string, [unknown, unknown]> | null;
};

/**
 * Ghi 1 dòng audit. Truyền `tx` của transaction chính để thao tác lỗi thì log cũng rollback.
 * Không bao giờ truyền mật khẩu/token vào `changes`.
 */
export async function audit(db: Db, entry: AuditEntry) {
  const { ip, userAgent, userId } = getRequestContext();
  await db.auditLog.create({
    data: {
      userId: entry.actorId === undefined ? userId : entry.actorId,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      summary: entry.summary.slice(0, 255),
      changes: (entry.changes ?? undefined) as Prisma.InputJsonValue | undefined,
      ip,
      userAgent,
    },
  });
}

/** Chỉ lấy các trường thực sự đổi: { field: [cũ, mới] }. Trả null nếu không đổi gì */
export function diff<T extends Record<string, unknown>>(
  before: T,
  after: Partial<T>,
  fields: (keyof T)[],
): Record<string, [unknown, unknown]> | null {
  const out: Record<string, [unknown, unknown]> = {};
  for (const f of fields) {
    if (!(f in after)) continue;
    const a = before[f];
    const b = after[f];
    const norm = (v: unknown) => (v instanceof Date ? v.toISOString() : typeof v === "object" && v !== null ? JSON.stringify(v) : v);
    if (norm(a) !== norm(b)) out[String(f)] = [norm(a) ?? null, norm(b) ?? null];
  }
  return Object.keys(out).length > 0 ? out : null;
}
