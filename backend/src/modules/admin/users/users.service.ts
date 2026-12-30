import bcrypt from "bcrypt";
import { audit } from "@src/modules/audit/audit.js";
import type { Prisma } from "@generated/prisma/client.js";
import { ACCOUNT_WHERE, accountTypeOf, type AccountType } from "@src/modules/user/account-type.js";
import type { AuthUser } from "@src/types/auth.js";
import { BCRYPT_SALT_ROUNDS, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import { userService } from "@src/modules/user/user.service.js";
import { vnMonthStart } from "@src/utils/vn-time.js";
import { toPagination } from "../admin.schema.js";
import type { CreateUserDto, ListUsersQuery, UpdateUserDto } from "./users.schema.js";

const GROUP_WHERE: Record<ListUsersQuery["group"], Prisma.UserWhereInput> = {
  all: {},
  staff: ACCOUNT_WHERE.staff,
  customer: ACCOUNT_WHERE.USER,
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
          isActive: true,
          isVerified: true,
          createdAt: true,
          profile: { select: { fullName: true, phone: true, avatarUrl: true } },
          roles: { select: { role: { select: { publicId: true, name: true, isSystem: true } } } },
          stores: { select: { store: { select: { publicId: true, name: true } } } },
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
      items: users.map(({ id, publicId, profile, roles, stores, ...u }) => ({
        id: publicId,
        ...u,
        accountType: accountTypeOf(roles.map((r) => r.role)),
        roles: roles.map((r) => ({ id: r.role.publicId, name: r.role.name, isSystem: r.role.isSystem })),
        stores: stores.map((s) => ({ id: s.store.publicId, name: s.store.name })),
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
    const [ADMIN, STAFF, USER] = await Promise.all([
      prisma.user.count({ where: ACCOUNT_WHERE.ADMIN }),
      prisma.user.count({ where: ACCOUNT_WHERE.STAFF }),
      prisma.user.count({ where: ACCOUNT_WHERE.USER }),
    ]);
    return { ADMIN, STAFF, USER };
  }

  /** Admin tạo thì dùng được ngay, không cần xác thực email */
  async create(actor: AuthUser, { email, password, name, phone, roleIds, storeIds }: CreateUserDto) {
    if ((await prisma.user.count({ where: { email } })) > 0) throw AppError.conflict(Messages.EMAIL_EXISTS);
    await userService.assertPhoneAvailable(phone);
    const links = await this.resolveLinks(roleIds, storeIds);
    if (links.type === "ADMIN" && actor.accountType !== "ADMIN") throw AppError.forbidden(Messages.ADMIN_ONLY_ACTION);
    await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          isVerified: true,
          password: await bcrypt.hash(password, BCRYPT_SALT_ROUNDS),
          profile: { create: { fullName: name, phone } },
          roles: { create: links.roles.map((r) => ({ roleId: r.id })) },
          stores: { create: links.stores.map((st) => ({ storeId: st.id })) },
        },
        select: { publicId: true },
      });
      await audit(tx, {
        action: "user.created",
        entityType: "user",
        entityId: created.publicId,
        summary: `Tạo tài khoản ${email} (${links.roles.length ? links.roles.map((r) => r.name).join(", ") : "Khách hàng"})`,
      });
    });
  }

  async update(actor: AuthUser, publicId: string, { name, phone, roleIds, storeIds }: UpdateUserDto) {
    const user = await this.find(publicId);
    const links = await this.resolveLinks(roleIds, storeIds);
    const oldRoles = user.roles.map((r) => r.role);
    const oldStores = user.stores.map((st) => st.store);
    const oldType = accountTypeOf(oldRoles);
    // Chỉ tài khoản Quản trị mới đụng tới tài khoản Quản trị / cấp quyền Quản trị
    if ((oldType === "ADMIN" || links.type === "ADMIN") && actor.accountType !== "ADMIN") {
      throw AppError.forbidden(Messages.ADMIN_ONLY_ACTION);
    }
    const ids = (list: { publicId: string }[]) => list.map((x) => x.publicId).sort().join();
    const linksChanged = ids(oldRoles) !== ids(links.roles) || ids(oldStores) !== ids(links.stores);
    if (user.id === actor.id && linksChanged) throw AppError.badRequest(Messages.SELF_UPDATE_FORBIDDEN);
    if (oldType === "ADMIN" && links.type !== "ADMIN") await this.assertNotLastAdmin(user.id);
    await userService.assertPhoneAvailable(phone, user.id);

    const profile = { fullName: name, phone };
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { profile: { upsert: { create: profile, update: profile } } },
      });
      if (!linksChanged) return;
      await tx.userRole.deleteMany({ where: { userId: user.id } });
      await tx.userRole.createMany({ data: links.roles.map((r) => ({ userId: user.id, roleId: r.id })) });
      await tx.userStore.deleteMany({ where: { userId: user.id } });
      await tx.userStore.createMany({ data: links.stores.map((st) => ({ userId: user.id, storeId: st.id })) });
      // Đổi vai trò / chi nhánh là thao tác nhạy cảm; sửa tên, SĐT thì không ghi
      await audit(tx, {
        actorId: actor.id,
        action: "user.roles_changed",
        entityType: "user",
        entityId: publicId,
        summary: `Đổi vai trò / chi nhánh của ${user.email}${oldType !== links.type ? ` (${oldType} → ${links.type})` : ""}`,
        changes: {
          ...(oldType !== links.type && { accountType: [oldType, links.type] }),
          roles: [oldRoles.map((r) => r.name), links.roles.map((r) => r.name)],
          stores: [oldStores.map((st) => st.name), links.stores.map((st) => st.name)],
        },
      });
    });
  }

  /** Khóa có hiệu lực ngay: authRequired chỉ nhận user đang active, refresh token cũ bị xóa */
  async setActive(actor: AuthUser, publicId: string, isActive: boolean) {
    const user = await this.find(publicId);
    if (user.id === actor.id) throw AppError.badRequest(Messages.SELF_UPDATE_FORBIDDEN);
    const isAdmin = accountTypeOf(user.roles.map((r) => r.role)) === "ADMIN";
    if (isAdmin && actor.accountType !== "ADMIN") throw AppError.forbidden(Messages.ADMIN_ONLY_ACTION);
    if (isAdmin && !isActive) await this.assertNotLastAdmin(user.id);
    await prisma.$transaction(async (tx) => {
      await tx.user.update({ where: { id: user.id }, data: { isActive } });
      if (!isActive) await tx.refreshToken.deleteMany({ where: { userId: user.id } });
      await audit(tx, {
        actorId: actor.id,
        action: isActive ? "user.unlocked" : "user.locked",
        entityType: "user",
        entityId: publicId,
        summary: `${isActive ? "Mở khóa" : "Khóa"} tài khoản ${user.email}`,
      });
    });
  }

  /** Không có vai trò nào = Khách hàng: không gắn chi nhánh */
  private async resolveLinks(roleIds: string[], storeIds: string[]) {
    const wantRoles = [...new Set(roleIds)];
    const wantStores = wantRoles.length ? [...new Set(storeIds)] : [];
    const [roles, stores] = await Promise.all([
      prisma.role.findMany({ where: { publicId: { in: wantRoles } }, select: { id: true, publicId: true, name: true, isSystem: true } }),
      prisma.store.findMany({ where: { publicId: { in: wantStores } }, select: { id: true, publicId: true, name: true } }),
    ]);
    if (roles.length !== wantRoles.length) throw AppError.badRequest(Messages.ROLE_NOT_FOUND);
    if (stores.length !== wantStores.length) throw AppError.badRequest(Messages.BRANCH_NOT_FOUND);
    return { roles, stores, type: accountTypeOf(roles) as AccountType };
  }

  private async assertNotLastAdmin(userId: number) {
    const others = await prisma.user.count({ where: { ...ACCOUNT_WHERE.ADMIN, isActive: true, id: { not: userId } } });
    if (others === 0) throw AppError.badRequest(Messages.LAST_ADMIN);
  }

  private async find(publicId: string) {
    const user = await prisma.user.findUnique({
      where: { publicId },
      select: {
        id: true,
        email: true,
        roles: { select: { role: { select: { publicId: true, name: true, isSystem: true } } } },
        stores: { select: { store: { select: { publicId: true, name: true } } } },
      },
    });
    if (!user) throw AppError.notFound(Messages.USER_NOT_FOUND);
    return user;
  }
}

export const adminUsersService = new AdminUsersService();
