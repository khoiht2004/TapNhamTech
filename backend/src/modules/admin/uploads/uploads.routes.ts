import { Router, type Request, type Response } from "express";
import { HttpStatus, Messages } from "@src/constants/index.js";
import { AppError } from "@src/errors/app-error.js";
import { uploadImage } from "@src/middlewares/index.js";

const router = Router();

router.post("/product-image", uploadImage("products").single("image"), (req: Request, res: Response) => {
  if (!req.file) throw AppError.badRequest(Messages.FILE_REQUIRED);
  res.success(HttpStatus.CREATED, { url: req.file.path });
});

export default router;
