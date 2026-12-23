import { v2 as cloudinary } from "cloudinary";
import { env } from "@src/config/env.js";

cloudinary.config({
  cloud_name: env.CLOUDINARY_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

/** Thư mục gốc của mọi ảnh dự án tải lên, xem uploadImage */
export const UPLOAD_ROOT = "tap_nham_tech";

/**
 * "https://res.cloudinary.com/<cloud>/image/upload/v123/tap_nham_tech/products/abc.jpg" → "tap_nham_tech/products/abc".
 * Ảnh ngoài (seed lấy từ CellphoneS) hoặc của cloud khác trả null, không bao giờ bị xóa.
 */
function toCloudinaryId(url: string) {
  const prefix = `https://res.cloudinary.com/${env.CLOUDINARY_NAME}/image/upload/`;
  if (!url.startsWith(prefix)) return null;
  const match = url.slice(prefix.length).match(new RegExp(`^(?:v\\d+/)?(${UPLOAD_ROOT}/[^.]+)\\.\\w+$`));
  return match?.[1] ?? null;
}

/**
 * Xóa ảnh không còn dùng. Gọi sau khi transaction đã commit: xóa lỗi chỉ để lại ảnh rác,
 * không được làm hỏng lần lưu của người dùng nên không ném lỗi ra ngoài.
 */
export function destroyImages(urls: (string | null | undefined)[]) {
  const ids = [...new Set(urls.flatMap((url) => (url ? [toCloudinaryId(url)] : [])))].filter(Boolean) as string[];
  if (ids.length === 0) return;
  void Promise.allSettled(ids.map((id) => cloudinary.uploader.destroy(id))).then((results) => {
    results.forEach((r, i) => {
      if (r.status === "rejected") console.error(`Không xóa được ảnh Cloudinary ${ids[i]}:`, r.reason);
    });
  });
}

export { cloudinary };
