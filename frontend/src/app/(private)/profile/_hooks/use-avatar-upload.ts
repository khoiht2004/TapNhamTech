import type { ChangeEvent } from "react";
import { toast } from "sonner";
import { useRemoveAvatarMutation, useUpdateAvatarMutation } from "@/services/auth.service";
import { getErrorMessage } from "@/services/base-query";
import { IMAGE_RULE_TEXT, isValidImage } from "@/utils/image-file";

/** Chọn ảnh là tải lên và lưu luôn, không cần bấm Lưu */
export function useAvatarUpload() {
  const [update, { isLoading: isUploading }] = useUpdateAvatarMutation();
  const [remove, { isLoading: isRemoving }] = useRemoveAvatarMutation();

  const selectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!isValidImage(file)) {
      toast.error(`Chỉ nhận ảnh ${IMAGE_RULE_TEXT}`);
      return;
    }
    try {
      await update(file).unwrap();
      toast.success("Đã đổi ảnh đại diện");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được ảnh đại diện"));
    }
  };

  const removeAvatar = async () => {
    try {
      await remove().unwrap();
      toast.success("Đã gỡ ảnh đại diện");
    } catch (error) {
      toast.error(getErrorMessage(error, "Không gỡ được ảnh đại diện"));
    }
  };

  return { selectFile, removeAvatar, isBusy: isUploading || isRemoving, isUploading };
}
