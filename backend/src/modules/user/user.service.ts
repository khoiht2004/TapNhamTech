import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { destroyImages } from "@src/lib/cloudinary.js";
import { prisma } from "@src/lib/prisma.js";
import { toPublicUser, type AuthUser } from "@src/types/auth.js";
import type { UpdateProfileDto } from "./user.schema.js";

class UserService {
  /** exceptUserId: user đang sửa hồ sơ được giữ lại số của chính mình */
  async assertPhoneAvailable(phone: string, exceptUserId?: number) {
    const owner = await prisma.profile.findUnique({ where: { phone }, select: { userId: true } });
    if (owner && owner.userId !== exceptUserId) throw AppError.conflict(Messages.PHONE_EXISTS);
  }

  async updateProfile(user: AuthUser, { name, phone, birthday, gender }: UpdateProfileDto) {
    await this.assertPhoneAvailable(phone, user.id);

    const data = { fullName: name, phone, gender, birthday: birthday ? new Date(birthday) : null };
    await prisma.profile.upsert({
      where: { userId: user.id },
      create: { ...data, userId: user.id },
      update: data,
    });
    return toPublicUser({ ...user, name, phone, birthday, gender });
  }

  /** null = gỡ ảnh. Ảnh cũ trên Cloudinary bị xóa sau khi đã lưu ảnh mới */
  async setAvatar(user: AuthUser, avatarUrl: string | null) {
    await prisma.profile.upsert({
      where: { userId: user.id },
      create: { userId: user.id, fullName: user.name, avatarUrl },
      update: { avatarUrl },
    });
    if (user.avatarUrl !== avatarUrl) destroyImages([user.avatarUrl]);
    return toPublicUser({ ...user, avatarUrl });
  }
}

export const userService = new UserService();
