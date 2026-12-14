import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import { Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { cloudinary } from "@src/lib/cloudinary.js";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3MB

const storage = new CloudinaryStorage({
  cloudinary,
  params: { folder: "user_avatar" } as Record<string, unknown>,
});

export const uploadCloud = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(AppError.badRequest(Messages.FILE_TYPE_INVALID));
  },
});
