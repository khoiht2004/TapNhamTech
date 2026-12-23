import { useState, type ChangeEvent } from "react";
import { useFieldArray, type Control } from "react-hook-form";
import { toast } from "sonner";
import { useUploadAdminImageMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import { IMAGE_RULE_TEXT, isValidImage } from "@/utils/image-file";
import type { ProductFormInput, ProductFormOutput } from "@/validations/admin.schema";

const MAX_IMAGES = 20;

export function useProductImages(control: Control<ProductFormInput, unknown, ProductFormOutput>) {
  const { fields, append, remove, move } = useFieldArray({ control, name: "images" });
  const [upload] = useUploadAdminImageMutation();
  const [uploading, setUploading] = useState(0);

  const selectFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    // Xóa giá trị để chọn lại đúng file vừa rồi vẫn nhận
    event.target.value = "";

    const valid = files.filter(isValidImage);
    if (valid.length < files.length) toast.error(`Chỉ nhận ảnh ${IMAGE_RULE_TEXT}`);
    const accepted = valid.slice(0, MAX_IMAGES - fields.length);
    if (accepted.length < valid.length) toast.error(`Tối đa ${MAX_IMAGES} ảnh mỗi sản phẩm`);
    if (accepted.length === 0) return;

    setUploading(accepted.length);
    const results = await Promise.allSettled(accepted.map((file) => upload({ folder: "products", file }).unwrap()));
    setUploading(0);
    // Thêm 1 lượt để giữ đúng thứ tự đã chọn
    append(results.flatMap((r) => (r.status === "fulfilled" ? [{ imageId: "", url: r.value.url }] : [])));
    const failed = results.find((r) => r.status === "rejected");
    if (failed) toast.error(getErrorMessage(failed.reason, "Có ảnh không tải lên được"));
  };

  return { images: fields, uploading, selectFiles, remove, makeCover: (index: number) => move(index, 0) };
}
