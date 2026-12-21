import { Router } from "express";
import { validate } from "@src/middlewares/index.js";
import { saveStoreSchema, updateStoreInfoSchema } from "@src/modules/store/store.schema.js";
import { setActiveSchema } from "../admin.schema.js";
import * as controller from "./store.controller.js";

const router = Router();

router.put("/info", validate(updateStoreInfoSchema), controller.updateInfo);
router.get("/branches", controller.listBranches);
router.post("/branches", validate(saveStoreSchema), controller.createBranch);
router.put("/branches/:id", validate(saveStoreSchema), controller.updateBranch);
router.patch("/branches/:id/active", validate(setActiveSchema), controller.setBranchActive);

export default router;
