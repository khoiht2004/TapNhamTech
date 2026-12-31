import bcrypt from "bcrypt";
import { audit } from "@src/modules/audit/audit.js";
import jwt from "jsonwebtoken";
import { env } from "@src/config/env.js";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  BCRYPT_SALT_ROUNDS,
  Messages,
  OTP_TTL_MS,
  REFRESH_TOKEN_TTL_MS,
} from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { queueService } from "@src/jobs/queue.service.js";
import { prisma } from "@src/lib/prisma.js";
import { userService } from "@src/modules/user/user.service.js";
import { accountTypeOf, accountTypeOfUser, accountTypeSelect } from "@src/modules/user/account-type.js";
import type { AuthUser } from "@src/types/auth.js";
import { ALL_PERMISSIONS, isPermission, type Permission } from "@src/constants/permissions.js";
import type { AccessTokenPayload } from "@src/types/jwt.js";
import { generateKey, generateOtp } from "@src/utils/crypto.js";
import type {
  ChangePasswordDto,
  LoginDto,
  RegisterDto,
  TokenPair,
  VerifyEmailDto,
} from "./auth.types.js";

/**
 * Gộp auth.model + revokedToken.model + auth.service cũ.
 * Prisma đã là data-access layer nên không cần thêm 1 lớp model bọc ngoài.
 */
class AuthService {
  // ─── Token ──────────────────────────────────────────────────────────────────

  verifyAccessToken(token: string) {
    return jwt.verify(token, env.AUTH_JWT_SECRET) as AccessTokenPayload;
  }

  private tryVerifyAccessToken(token: string) {
    try {
      return this.verifyAccessToken(token);
    } catch {
      return null;
    }
  }

  async isTokenRevoked(token: string) {
    const count = await prisma.revokedToken.count({ where: { token } });
    return count > 0;
  }

  private async issueTokens(user: {
    id: number;
    publicId: string;
  }): Promise<TokenPair> {
    const expiredAt = Math.floor(Date.now() / 1000) + ACCESS_TOKEN_TTL_SECONDS;
    // jti: mỗi token là duy nhất. Thiếu nó, login → logout → login trong cùng 1 giây
    // sẽ sinh lại đúng token vừa bị thu hồi
    const accessToken = jwt.sign(
      { sub: user.publicId, exp: expiredAt, jti: generateKey(16) },
      env.AUTH_JWT_SECRET,
    );

    const refreshToken = generateKey();
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_MS),
      },
    });

    return { accessToken, refreshToken, expiredAt };
  }

  // ─── User ───────────────────────────────────────────────────────────────────

  /**
   * Tìm user đang active theo id nội bộ hoặc publicId (từ JWT).
   * issuedAt (iat của access token, giây): token cấp trước lần đổi mật khẩu gần nhất bị từ chối
   */
  async findAuthUser(
    where: { id: number } | { publicId: string },
    issuedAt?: number,
  ): Promise<AuthUser | null> {
    const user = await prisma.user.findFirst({
      where: { ...where, isActive: true },
      select: {
        id: true,
        publicId: true,
        email: true,
        isVerified: true,
        passwordChangedAt: true,
        profile: {
          select: { fullName: true, phone: true, avatarUrl: true, birthday: true, gender: true },
        },
        roles: { select: { role: { select: { isSystem: true, permissions: { select: { permission: true } } } } } },
        stores: { select: { store: { select: { id: true, publicId: true, name: true } } } },
      },
    });
    if (!user) return null;

    const { profile, roles, stores, passwordChangedAt, ...rest } = user;
    if (issuedAt !== undefined && passwordChangedAt && issuedAt < Math.floor(passwordChangedAt.getTime() / 1000)) {
      throw AppError.unauthorized(Messages.TOKEN_REVOKED);
    }
    const accountType = accountTypeOf(roles.map((r) => r.role));
    let permissions: Permission[] = [];
    if (accountType === "ADMIN") permissions = [...ALL_PERMISSIONS];
    else if (accountType === "STAFF") {
      const keys = new Set(roles.flatMap((r) => r.role.permissions.map((p) => p.permission)));
      // Bỏ quyền đã gỡ khỏi code nhưng còn sót trong DB
      permissions = [...keys].filter(isPermission);
    }
    return {
      ...rest,
      accountType,
      permissions,
      stores: accountType === "USER" ? [] : stores.map((s) => s.store),
      name: profile?.fullName ?? null,
      phone: profile?.phone ?? null,
      avatarUrl: profile?.avatarUrl ?? null,
      birthday: profile?.birthday?.toISOString().slice(0, 10) ?? null,
      gender: profile?.gender ?? null,
    };
  }

  // ─── Use cases ──────────────────────────────────────────────────────────────

  async register({ name, email, phone, password }: RegisterDto) {
    const exists = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    if (exists) throw AppError.conflict(Messages.EMAIL_EXISTS);
    if (phone) await userService.assertPhoneAvailable(phone);

    const user = await prisma.user.create({
      data: {
        email,
        password: await bcrypt.hash(password, BCRYPT_SALT_ROUNDS),
        profile: { create: { fullName: name, phone: phone ?? null } },
      },
      select: { id: true, publicId: true, email: true },
    });

    await this.sendVerificationOtp(user.id, user.email);
    return { id: user.publicId, email: user.email };
  }

  async login({ email, password }: LoginDto) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        publicId: true,
        email: true,
        password: true,
        isVerified: true,
        isActive: true,
        ...accountTypeSelect,
      },
    });

    // Không phân biệt "sai email" và "sai mật khẩu" để tránh dò tài khoản
    const isMatch = user
      ? await bcrypt.compare(password, user.password)
      : false;
    const accountType = user ? accountTypeOfUser(user) : "USER";
    const isStaff = accountType !== "USER";
    if (!user || !isMatch || !user.isActive) {
      // Chỉ ghi đăng nhập sai vào tài khoản quản trị (khách hàng không ghi)
      if (user && isStaff) {
        await audit(prisma, {
          actorId: null,
          action: "auth.login_failed",
          entityType: "user",
          entityId: user.publicId,
          summary: `Đăng nhập thất bại: ${user.email}${user.isActive ? "" : " (tài khoản đã khóa)"}`,
        });
      }
      throw AppError.unauthorized(Messages.INVALID_CREDENTIALS);
    }
    if (!user.isVerified) throw AppError.forbidden(Messages.NOT_VERIFIED);

    const tokens = await this.issueTokens(user);
    if (isStaff) {
      await audit(prisma, {
        actorId: user.id,
        action: "auth.admin_login",
        entityType: "user",
        entityId: user.publicId,
        summary: `${user.email} đăng nhập (${accountType})`,
      });
    }
    return {
      id: user.publicId,
      email: user.email,
      accountType,
      ...tokens,
    };
  }

  async refresh(token: string) {
    const stored = await prisma.refreshToken.findUnique({
      where: { token },
      select: { userId: true, expiresAt: true },
    });
    if (!stored || stored.expiresAt < new Date()) {
      throw AppError.unauthorized(Messages.REFRESH_TOKEN_INVALID);
    }

    // Rotation: token cũ chỉ dùng được 1 lần
    await prisma.refreshToken.deleteMany({ where: { token } });

    const user = await this.findAuthUser({ id: stored.userId });
    if (!user) throw AppError.unauthorized(Messages.USER_NOT_FOUND);

    return this.issueTokens(user);
  }

  /**
   * Xóa refresh token + thu hồi access token.
   * Access token hết hạn/không hợp lệ thì bỏ qua: vẫn phải logout được phiên đó.
   */
  async logout(refreshToken: string, accessToken: string | null) {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
    await this.revokeAccessToken(accessToken);
  }

  /** Đưa access token vào danh sách thu hồi tới khi nó hết hạn */
  private async revokeAccessToken(accessToken: string | null) {
    const payload = accessToken ? this.tryVerifyAccessToken(accessToken) : null;
    if (!accessToken || !payload) return;
    if (await this.isTokenRevoked(accessToken)) return;

    const user = await prisma.user.findUnique({
      where: { publicId: payload.sub },
      select: { id: true },
    });
    await prisma.revokedToken.create({
      data: {
        token: accessToken,
        expiresAt: new Date(payload.exp * 1000),
        userId: user?.id ?? null,
      },
    });
  }

  async verifyEmail({ email, code }: VerifyEmailDto) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        isVerified: true,
        verificationCode: true,
        verificationCodeExpAt: true,
      },
    });
    if (!user) throw AppError.notFound(Messages.ACCOUNT_NOT_FOUND);
    if (user.isVerified) throw AppError.badRequest(Messages.ALREADY_VERIFIED);
    if (user.verificationCode !== code)
      throw AppError.badRequest(Messages.OTP_INVALID);
    if (
      !user.verificationCodeExpAt ||
      user.verificationCodeExpAt < new Date()
    ) {
      throw AppError.badRequest(Messages.OTP_EXPIRED);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: {
        isVerified: true,
        verificationCode: null,
        verificationCodeExpAt: null,
      },
    });
  }

  async resendVerification(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, isVerified: true },
    });
    if (!user) throw AppError.notFound(Messages.ACCOUNT_NOT_FOUND);
    if (user.isVerified) throw AppError.badRequest(Messages.ALREADY_VERIFIED);

    await this.sendVerificationOtp(user.id, user.email);
  }

  /** Đăng xuất mọi thiết bị khác, trả cặp token mới cho thiết bị đang dùng */
  async changePassword(
    user: AuthUser,
    { oldPassword, newPassword }: ChangePasswordDto,
    accessToken: string,
  ) {
    const current = await prisma.user.findUnique({
      where: { id: user.id },
      select: { password: true },
    });
    if (!current || !(await bcrypt.compare(oldPassword, current.password))) {
      throw AppError.badRequest(Messages.WRONG_PASSWORD);
    }

    const password = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);
    // Làm tròn xuống giây (iat của JWT tính bằng giây) để cặp token cấp ngay sau đây vẫn hợp lệ
    const passwordChangedAt = new Date(Math.floor(Date.now() / 1000) * 1000);
    await prisma.$transaction([
      prisma.user.update({ where: { id: user.id }, data: { password, passwordChangedAt } }),
      prisma.refreshToken.deleteMany({ where: { userId: user.id } }),
    ]);
    // Token cũ cấp cùng giây với lúc đổi vẫn lọt qua passwordChangedAt → thu hồi riêng token đang dùng
    await this.revokeAccessToken(accessToken);
    const tokens = await this.issueTokens(user);
    if (user.accountType !== "USER") {
      await audit(prisma, {
        actorId: user.id,
        action: "auth.password_changed",
        entityType: "user",
        entityId: user.publicId,
        summary: `${user.email} đổi mật khẩu`,
      });
    }
    await queueService.push(
      "sendPasswordChangeEmail",
      { email: user.email },
      1,
    );
    return tokens;
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private async sendVerificationOtp(userId: number, email: string) {
    const code = generateOtp();
    await prisma.user.update({
      where: { id: userId },
      data: {
        verificationCode: code,
        verificationCodeExpAt: new Date(Date.now() + OTP_TTL_MS),
      },
    });
    await queueService.push("sendVerificationEmail", { email, code }, 1);
  }
}

export const authService = new AuthService();
