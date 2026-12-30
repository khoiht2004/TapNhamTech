import { Router } from "express";
import { can, validate } from "@src/middlewares/index.js";
import * as controller from "./roles.controller.js";
import { saveRoleSchema } from "./roles.schema.js";

const router = Router();

// Form người dùng cần danh sách vai trò để gán
const read = can("role.manage", "user.view", "user.manage");
router.get("/permissions", read, controller.permissions);
router.get("/", read, controller.list);
router.post("/", can("role.manage"), validate(saveRoleSchema), controller.create);
router.put("/:id", can("role.manage"), validate(saveRoleSchema), controller.update);

export default router;
