import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./coupon.controller.js";
import { saveCouponSchema } from "./coupon.schema.js";

const router = Router();

router.use(authRequired);
router.get("/mine", controller.getMine);
router.post("/mine", validate(saveCouponSchema), controller.save);

export default router;
