"use client";

import { CameraIcon, Loader2Icon } from "lucide-react";
import { UserAvatar } from "@/components/common/user-avatar";
import type { User } from "@/types";
import { IMAGE_TYPES } from "@/utils/image-file";
import type { useAvatarUpload } from "../_hooks/use-avatar-upload";

/** Avatar có nút máy ảnh: chọn ảnh là lưu luôn */
export function AvatarPicker({ user, upload }: { user: User; upload: ReturnType<typeof useAvatarUpload> }) {
  const { selectFile, isBusy, isUploading } = upload;

  return (
    <span className="relative shrink-0">
      <UserAvatar user={user} className="size-16 text-xl sm:size-20 sm:text-2xl" />
      {isUploading && (
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-inverse-surface/50">
          <Loader2Icon className="size-6 animate-spin text-on-primary" aria-hidden />
        </span>
      )}
      <label
        title="Đổi ảnh đại diện"
        className="absolute -right-1.5 -bottom-1.5 flex size-9 cursor-pointer items-center justify-center rounded-full border-2 border-surface-lowest bg-primary text-on-primary transition-transform focus-within:ring-3 focus-within:ring-ring/50 hover:scale-105 has-disabled:cursor-not-allowed has-disabled:opacity-60"
      >
        <input
          type="file"
          accept={IMAGE_TYPES}
          disabled={isBusy}
          aria-label="Đổi ảnh đại diện"
          onChange={selectFile}
          className="sr-only"
        />
        <CameraIcon className="size-4" aria-hidden />
      </label>
      <span className="sr-only" role="status">
        {isUploading && "Đang tải ảnh đại diện lên"}
      </span>
    </span>
  );
}
