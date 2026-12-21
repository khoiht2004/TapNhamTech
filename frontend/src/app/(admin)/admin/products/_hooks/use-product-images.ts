import { useState, type ChangeEvent } from "react";
import { useFieldArray, type Control } from "react-hook-form";
import { toast } from "sonner";
import { useUploadProductImageMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { ProductFormInput, ProductFormOutput } from "@/validations/admin.schema";

/** Khớp giới hạn của backend */
const MAX_FILE_SIZE = 3 * 1024 * 1024;
const MAX_IMAGES = 20;
export const IMAGE_TYPES = "image/jpeg,image/png,image/webp";

export function useProductImages(control: Control<ProductFormInput, unknown, ProductFormOutput>) {
  const { fields, append, remove, move } = useFieldArray({ control, name: "images" });
  const [upload] = useUploadProductImageMutation();
  const [uploading, setUploading] = useState(0);

  const selectFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    // Xóa giá trị để chọn lại đúng file vừa rồi vẫn nhận
    event.target.value = "";

    const valid = files.filter((file) => IMAGE_TYPES.includes(file.type) && file.size <= MAX_FILE_SIZE);
    if (valid.length < files.length) toast.error("Chỉ nhận ảnh JPG, PNG, WebP dưới 3MB");
    const accepted = valid.slice(0, MAX_IMAGES - fields.length);
    if (accepted.length < valid.length) toast.error(`Tối đa ${MAX_IMAGES} ảnh mỗi sản phẩm`);
    if (accepted.length === 0) return;

    setUploading(accepted.length);
    const results = await Promise.allSettled(accepted.map((file) => upload(file).unwrap()));
    setUploading(0);
    // Thêm 1 lượt để giữ đúng thứ tự đã chọn
    append(results.flatMap((r) => (r.status === "fulfilled" ? [{ imageId: "", url: r.value.url }] : [])));
    const failed = results.find((r) => r.status === "rejected");
    if (failed) toast.error(getErrorMessage(failed.reason, "Có ảnh không tải lên được"));
  };

  return { images: fields, uploading, selectFiles, remove, makeCover: (index: number) => move(index, 0) };
}
