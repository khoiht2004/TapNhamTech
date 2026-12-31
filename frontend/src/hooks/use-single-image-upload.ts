import type { ChangeEvent } from "react";
import { toast } from "sonner";
import { useUploadAdminImageMutation, type AdminUploadFolder } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import { takeImageFile } from "@/utils/image-file";

/** Chọn file là tải lên Cloudinary ngay, trả link qua onChange. Ảnh cũ do backend xóa khi lưu form */
export function useSingleImageUpload(folder: AdminUploadFolder, onChange: (url: string) => void) {
  const [upload, { isLoading }] = useUploadAdminImageMutation();

  const selectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = takeImageFile(event);
    if (!file) return;
    try {
      const { url } = await upload({ folder, file }).unwrap();
      onChange(url);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không tải được ảnh lên"));
    }
  };

  return { isUploading: isLoading, selectFile };
}
