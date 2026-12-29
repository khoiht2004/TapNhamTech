import bcrypt from "bcrypt";
import { audit } from "@src/modules/audit/audit.js";
import type { Prisma, Role } from "@generated/prisma/client.js";
import { BCRYPT_SALT_ROUNDS, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { userService } from "@src/modules/user/user.service.js";
import { vnMonthStart } from "@src/utils/vn-time.js";
import { toPagination } from "../admin.schema.js";
import type { CreateUserDto, ListUsersQuery, UpdateUserDto } from "./users.schema.js";

const GROUP_WHERE: Record<ListUsersQuery["group"], Prisma.UserWhereInput> = {
  all: {},
  staff: { role: { in: ["ADMIN", "STAFF"] } },
  customer: { role: "USER" },
  locked: { isActive: false },
};

class AdminUsersService {
  async list({ search, group, page, limit }: ListUsersQuery) {
    const where: Prisma.UserWhereInput = {
      ...GROUP_WHERE[group],
      ...(search && {
        OR: [
          { email: { contains: search } },
          { profile: { OR: [{ fullName: { contains: search } }, { phone: { contains: search } }] } },
        ],
      }),
    };
    const [users, total, all, staff, customer, locked, newThisMonth] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          publicId: true,
          email: true,
          role: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
          profile: { select: { fullName: true, phone: true, avatarUrl: true } },
        },
      }),
      prisma.user.count({ where }),
      prisma.user.count(),
      prisma.user.count({ where: GROUP_WHERE.staff }),
      prisma.user.count({ where: GROUP_WHERE.customer }),
      prisma.user.count({ where: GROUP_WHERE.locked }),
      prisma.user.count({ where: { createdAt: { gte: vnMonthStart() } } }),
    ]);

    // Chỉ tính đơn đã giao thành công
    const spending = await prisma.order.groupBy({
      by: ["userId"],
      where: { userId: { in: users.map((u) => u.id) }, status: "DELIVERED" },
      _count: { _all: true },
      _sum: { total: true },
    });
    const spendingOf = new Map(spending.map((s) => [s.userId, s]));

    return {
      items: users.map(({ id, publicId, profile, ...u }) => ({
        id: publicId,
        ...u,
        name: profile?.fullName ?? null,
        phone: profile?.phone ?? null,
        avatarUrl: profile?.avatarUrl ?? null,
        orderCount: spendingOf.get(id)?._count._all ?? 0,
        totalSpent: Number(spendingOf.get(id)?._sum.total ?? 0),
      })),
      pagination: toPagination(page, limit, total),
      stats: { all, staff, customer, locked, newThisMonth },
    };
  }

  async countByRole() {
    const groups = await prisma.user.groupBy({ by: ["role"], _count: { _all: true } });
    const count = (role: Role) => groups.find((g) => g.role === role)?._count._all ?? 0;
    return { ADMIN: count("ADMIN"), STAFF: count("STAFF"), USER: count("USER") };
  }

  /** Admin tạo thì dùng được ngay, không cần xác thực email */
  async create({ email, password, name, phone, role }: CreateUserDto) {
    if ((await prisma.user.count({ where: { email } })) > 0) throw AppError.conflict(Messages.EMAIL_EXISTS);
    await userService.assertPhoneAvailable(phone);
    const created = await prisma.user.create({
      data: {
        email,
        role,
        isVerified: true,
        password: await bcrypt.hash(password, BCRYPT_SALT_ROUNDS),
        profile: { create: { fullName: name, phone } },
      },
      select: { publicId: true },
    });
    await audit(prisma, {
      action: "user.created",
      entityType: "user",
      entityId: created.publicId,
      summary: `Tạo tài khoản ${email} (${role})`,
    });
  }

  async update(adminId: number, publicId: string, { name, phone, role }: UpdateUserDto) {
    const user = await this.find(publicId);
    if (user.id === adminId && role !== user.role) throw AppError.badRequest(Messages.SELF_UPDATE_FORBIDDEN);
    await userService.assertPhoneAvailable(phone, user.id);
    const profile = { fullName: name, phone };
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { role, profile: { upsert: { create: profile, update: profile } } },
      });
      // Chỉ đổi quyền mới cần ghi: sửa tên/số điện thoại không phải hành vi nhạy cảm
      if (role !== user.role) {
        await audit(tx, {
          actorId: adminId,
          action: "user.role_changed",
          entityType: "user",
          entityId: publicId,
          summary: `Đổi quyền ${user.email}: ${user.role} → ${role}`,
          changes: { role: [user.role, role] },
        });
      }
    });
  }

  /** Khóa có hiệu lực ngay: authRequired chỉ nhận user đang active, refresh token cũ bị xóa */
  async setActive(adminId: number, publicId: string, isActive: boolean) {
    const user = await this.find(publicId);
    if (user.id === adminId) throw AppError.badRequest(Messages.SELF_UPDATE_FORBIDDEN);
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { isActive } });
      if (!isActive) await tx.refreshToken.deleteMany({ where: { userId: user.id } });
      await audit(tx, {
        actorId: adminId,
        action: isActive ? "user.unlocked" : "user.locked",
        entityType: "user",
        entityId: publicId,
        summary: `${isActive ? "Mở khóa" : "Khóa"} tài khoản ${user.email}`,
      });
    });
  }

  private async find(publicId: string) {
    const user = await prisma.user.findUnique({ where: { publicId }, select: { id: true, role: true, email: true } });
    if (!user) throw AppError.notFound(Messages.USER_NOT_FOUND);
    return user;
  }
}

export const adminUsersService = new AdminUsersService();
