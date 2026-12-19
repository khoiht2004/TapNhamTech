import { prisma } from "@src/lib/prisma.js";
import { toPublicUser, type AuthUser } from "@src/types/auth.js";
import type { UpdateProfileDto } from "./user.schema.js";

class UserService {
  async updateProfile(user: AuthUser, { name, phone, birthday, gender }: UpdateProfileDto) {
    const data = { fullName: name, phone, gender, birthday: birthday ? new Date(birthday) : null };
    await prisma.profile.upsert({
      where: { userId: user.id },
      create: { ...data, userId: user.id },
      update: data,
    });
    return toPublicUser({ ...user, name, phone, birthday, gender });
  }
}

export const userService = new UserService();
