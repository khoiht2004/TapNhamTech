import type { ChangeEvent } from "react";
import { toast } from "sonner";

/** Khớp giới hạn của backend (middlewares/request/upload.ts) */
export const IMAGE_TYPES = "image/jpeg,image/png,image/webp";
const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
export const IMAGE_RULE_TEXT = "JPG, PNG, WebP, tối đa 3MB";

export const isValidImage = (file: File) => IMAGE_TYPES.split(",").includes(file.type) && file.size <= MAX_IMAGE_SIZE;

/** Lấy ảnh vừa chọn từ input file; sai định dạng/dung lượng thì báo lỗi và trả null */
export function takeImageFile(event: ChangeEvent<HTMLInputElement>) {
  const file = event.target.files?.[0];
  // Xóa giá trị để chọn lại đúng file vừa rồi vẫn nhận
  event.target.value = "";
  if (!file) return null;
  if (!isValidImage(file)) {
    toast.error(`Chỉ nhận ảnh ${IMAGE_RULE_TEXT}`);
    return null;
  }
  return file;
}
