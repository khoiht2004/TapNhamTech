/**
 * Biến môi trường phía client. Next chỉ inline biến có prefix NEXT_PUBLIC_,
 * và phải truy cập đúng dạng `process.env.NEXT_PUBLIC_X` (không destructure).
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error("Thiếu biến môi trường NEXT_PUBLIC_API_URL (xem .env.example)");
}

export const env = {
  apiUrl: apiUrl.replace(/\/$/, ""),
  /** Link hồ sơ website trên online.gov.vn. Để trống = chưa được Bộ Công Thương xác nhận */
  moitUrl: process.env.NEXT_PUBLIC_MOIT_URL || null,
} as const;
