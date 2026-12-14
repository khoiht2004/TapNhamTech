import "dotenv/config";
import { z } from "zod";

/**
 * Validate toàn bộ biến môi trường ngay lúc khởi động.
 * Thiếu/sai biến → app crash sớm với message rõ ràng thay vì lỗi mơ hồ lúc runtime.
 */
const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5173,http://localhost:5174")
    .transform((val) =>
      val
        .split(",")
        .map((o) => o.trim())
        .filter(Boolean),
    ),

  // Database
  DB_HOST: z.string().default("localhost"),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().min(1),
  DB_PASSWORD: z.string().default(""),
  DB_NAME: z.string().min(1),

  // Auth
  AUTH_JWT_SECRET: z.string().min(1),

  // Mail
  MAIL_FROM_ADDRESS: z.string().email(),
  MAIL_FROM_NAME: z.string().default("Tạp Nham Tech"),
  GOOGLE_APP_PASSWORD: z.string().min(1),

  // Cloudinary (optional: chỉ cần khi dùng upload)
  CLOUDINARY_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),

  // AI (optional: dùng cho chatbot sau này)
  AI_GATEWAY_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  console.error(z.prettifyError(parsed.error));
  process.exit(1);
}

export const env = parsed.data;
export const isProduction = env.NODE_ENV === "production";
