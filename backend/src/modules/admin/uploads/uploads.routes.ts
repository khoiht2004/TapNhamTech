import { Router, type Request, type Response } from "express";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { uploadImage } from "@src/middlewares/index.js";

/** Mỗi loại ảnh 1 thư mục trên Cloudinary. Frontend gọi POST /admin/uploads/<folder> */
export const ADMIN_UPLOAD_FOLDERS = ["products", "categories", "brands"] as const;

const router = Router();

const sendUrl = (req: Request, res: Response) => {
  if (!req.file) throw AppError.badRequest(Messages.FILE_REQUIRED);
  res.success(HttpStatus.CREATED, { url: req.file.path });
};

for (const folder of ADMIN_UPLOAD_FOLDERS) {
  router.post(`/${folder}`, uploadImage(folder).single("image"), sendUrl);
}

export default router;
