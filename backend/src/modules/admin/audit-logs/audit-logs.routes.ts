import { Router, type Request, type Response } from "express";
import { accountTypeOfUser, accountTypeSelect } from "@src/modules/user/account-type.js";
import { z } from "zod";
import type { Prisma } from "@generated/prisma/client.js";
import { HttpStatus } from "@src/constants/index.js";
import { prisma } from "@src/lib/prisma.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { vnDayEnd, vnDayStart } from "@src/utils/vn-time.js";
import { adminListBase, toPagination } from "../admin.schema.js";

const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày không hợp lệ").optional();

const listAuditLogsQuerySchema = z.object({
  ...adminListBase,
  /** Nhóm hành động: tiền tố trước dấu chấm, vd "order" */
  group: z.string().trim().max(32).optional(),
  /** publicId người làm */
  user: z.string().trim().max(32).optional(),
  from: day,
  to: day,
});

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const { search, group, user, from, to, page, limit } = parseQuery(listAuditLogsQuerySchema, req.query);
  const where: Prisma.AuditLogWhereInput = {
    ...(group && { action: { startsWith: `${group}.` } }),
    ...(user && { user: { publicId: user } }),
    ...((from || to) && {
      createdAt: { ...(from && { gte: vnDayStart(from) }), ...(to && { lte: vnDayEnd(to) }) },
    }),
    ...(search && { OR: [{ summary: { contains: search } }, { entityId: search }] }),
  };
  const [rows, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        user: { select: { publicId: true, email: true, ...accountTypeSelect, profile: { select: { fullName: true } } } },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);
  res.success(HttpStatus.OK, {
    items: rows.map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      summary: l.summary,
      changes: l.changes,
      ip: l.ip,
      userAgent: l.userAgent,
      createdAt: l.createdAt,
      user: l.user && {
        id: l.user.publicId,
        email: l.user.email,
        accountType: accountTypeOfUser(l.user),
        name: l.user.profile?.fullName ?? null,
      },
    })),
    pagination: toPagination(page, limit, total),
  });
});

export default router;
