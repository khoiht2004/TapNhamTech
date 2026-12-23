import type { ChangeEvent } from "react";
import { toast } from "sonner";
import { useUploadAdminImageMutation, type AdminUploadFolder } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import { IMAGE_RULE_TEXT, isValidImage } from "@/utils/image-file";

/** Chọn file là tải lên Cloudinary ngay, trả link qua onChange. Ảnh cũ do backend xóa khi lưu form */
export function useSingleImageUpload(folder: AdminUploadFolder, onChange: (url: string) => void) {
  const [upload, { isLoading }] = useUploadAdminImageMutation();

  const selectFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Xóa giá trị để chọn lại đúng file vừa rồi vẫn nhận
    event.target.value = "";
    if (!file) return;
    if (!isValidImage(file)) {
      toast.error(`Chỉ nhận ảnh ${IMAGE_RULE_TEXT}`);
      return;
    }
    try {
      const { url } = await upload({ folder, file }).unwrap();
      onChange(url);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không tải được ảnh lên"));
    }
  };

  return { isUploading: isLoading, selectFile };
}
