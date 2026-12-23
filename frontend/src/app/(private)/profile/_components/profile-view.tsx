"use client";

import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useAvatarUpload } from "../_hooks/use-avatar-upload";
import { AvatarPicker } from "./avatar-picker";
import { ChangePasswordForm } from "./change-password-form";
import { PersonalInfoForm } from "./personal-info-form";
import { ProfileSection } from "./profile-section";

export function ProfileView() {
  const { user } = useCurrentUser();
  const avatar = useAvatarUpload();
  if (!user) return null;

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-lowest">
      <header className="flex items-center gap-5 p-5 sm:p-8">
        <AvatarPicker user={user} upload={avatar} />
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="typo-headline-sm text-on-surface">{user.name}</h1>
          <p className="text-sm text-on-surface-variant">Cập nhật thông tin cá nhân và mật khẩu đăng nhập</p>
          {user.avatarUrl && (
            <Button
              variant="link"
              className="h-11 self-start px-0 text-on-surface-variant hover:text-destructive"
              disabled={avatar.isBusy}
              onClick={avatar.removeAvatar}
            >
              Gỡ ảnh đại diện
            </Button>
          )}
        </div>
      </header>
      <ProfileSection title="Thông tin cá nhân" description="Tên và số điện thoại được điền sẵn khi bạn thêm địa chỉ giao hàng.">
        <PersonalInfoForm user={user} />
      </ProfileSection>
      <ProfileSection
        title="Đổi mật khẩu"
        description="Tối thiểu 8 ký tự, có cả chữ và số. Đổi xong, các thiết bị khác sẽ bị đăng xuất."
      >
        <ChangePasswordForm />
      </ProfileSection>
    </div>
  );
}
