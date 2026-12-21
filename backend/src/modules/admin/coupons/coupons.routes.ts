import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./coupons.controller.js";
import { saveCouponSchema } from "./coupons.schema.js";

const router = Router();

router.get("/", controller.list);
router.post("/", validate(saveCouponSchema), controller.create);
router.put("/:id", validate(saveCouponSchema), controller.update);
router.patch("/:id/active", validate(setActiveSchema), controller.setActive);

export default router;
