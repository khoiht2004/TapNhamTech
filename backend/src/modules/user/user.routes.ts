import { Router } from "express";
import { authRequired, uploadImage, validate } from "@src/middlewares/index.js";
import * as controller from "./user.controller.js";
import { updateProfileSchema } from "./user.schema.js";

const router = Router();

router.patch("/me", authRequired, validate(updateProfileSchema), controller.updateProfile);
router.post("/me/avatar", authRequired, uploadImage("avatars").single("image"), controller.updateAvatar);
router.delete("/me/avatar", authRequired, controller.removeAvatar);

export default router;
