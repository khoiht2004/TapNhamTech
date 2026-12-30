import { audit } from "@src/modules/audit/audit.js";
import { Messages } from "@src/constants/index.js";
import { PERMISSION_GROUPS, type Permission } from "@src/constants/permissions.js";
import { AppError } from "@src/errors/app-error.js";
import { prisma } from "@src/lib/prisma.js";
import type { AuthUser } from "@src/types/auth.js";
import type { SaveRoleDto } from "./roles.schema.js";

class AdminRolesService {
  permissionGroups() {
    return PERMISSION_GROUPS;
  }

  /** Không phân trang: số vai trò của 1 cửa hàng chỉ vài chục */
  async list() {
    const roles = await prisma.role.findMany({
      orderBy: [{ isSystem: "desc" }, { id: "asc" }],
      select: {
        publicId: true,
        name: true,
        description: true,
        isSystem: true,
        createdAt: true,
        permissions: { select: { permission: true } },
        _count: { select: { users: true } },
      },
    });
    return roles.map(({ publicId, permissions, _count, ...r }) => ({
      id: publicId,
      ...r,
      permissions: permissions.map((p) => p.permission),
      memberCount: _count.users,
    }));
  }

  async create(actor: AuthUser, dto: SaveRoleDto) {
    const permissions = this.assertGrantable(actor, dto.permissions);
    await this.assertNameFree(dto.name);
    return prisma.$transaction(async (tx) => {
      const role = await tx.role.create({
        data: {
          name: dto.name,
          description: dto.description || null,
          permissions: { create: permissions.map((permission) => ({ permission })) },
        },
        select: { publicId: true },
      });
      await audit(tx, {
        actorId: actor.id,
        action: "role.created",
        entityType: "role",
        entityId: role.publicId,
        summary: `Tạo vai trò "${dto.name}" (${permissions.length} quyền)`,
        changes: { permissions: [null, permissions] },
      });
      return { id: role.publicId };
    });
  }

  async update(actor: AuthUser, publicId: string, dto: SaveRoleDto) {
    const role = await prisma.role.findUnique({
      where: { publicId },
      select: { id: true, name: true, isSystem: true, permissions: { select: { permission: true } } },
    });
    if (!role) throw AppError.notFound(Messages.ROLE_NOT_FOUND);
    if (role.isSystem) throw AppError.badRequest(Messages.SYSTEM_ROLE_LOCKED);
    const permissions = this.assertGrantable(actor, dto.permissions);
    await this.assertNameFree(dto.name, role.id);

    const before = role.permissions.map((p) => p.permission).sort();
    await prisma.$transaction(async (tx) => {
      await tx.role.update({
        where: { id: role.id },
        data: { name: dto.name, description: dto.description || null },
      });
      await tx.rolePermission.deleteMany({ where: { roleId: role.id } });
      await tx.rolePermission.createMany({ data: permissions.map((permission) => ({ roleId: role.id, permission })) });
      await audit(tx, {
        actorId: actor.id,
        action: "role.updated",
        entityType: "role",
        entityId: publicId,
        summary: `Sửa vai trò "${dto.name}"`,
        changes: {
          ...(role.name !== dto.name && { name: [role.name, dto.name] }),
          permissions: [before, [...permissions].sort()],
        },
      });
    });
  }

  /** Chặn leo quyền: người không phải ADMIN chỉ cấp được quyền mình đang có */
  private assertGrantable(actor: AuthUser, wanted: string[]) {
    const permissions = [...new Set(wanted)] as Permission[];
    if (actor.accountType !== "ADMIN" && permissions.some((p) => !actor.permissions.includes(p))) {
      throw AppError.forbidden(Messages.PERMISSION_NOT_OWNED);
    }
    return permissions;
  }

  private async assertNameFree(name: string, exceptId?: number) {
    const taken = await prisma.role.count({ where: { name, ...(exceptId && { id: { not: exceptId } }) } });
    if (taken > 0) throw AppError.conflict(Messages.ROLE_NAME_EXISTS);
  }
}

export const adminRolesService = new AdminRolesService();
