import { Router } from "express";
import { authRequired, validate } from "@src/middlewares/index.js";
import * as controller from "./address.controller.js";
import { saveAddressSchema } from "./address.schema.js";

const router = Router();

router.use(authRequired);
router.get("/", controller.list);
router.post("/", validate(saveAddressSchema), controller.create);
router.put("/:id", validate(saveAddressSchema), controller.update);
router.patch("/:id/default", controller.setDefault);
router.delete("/:id", controller.remove);

export default router;
