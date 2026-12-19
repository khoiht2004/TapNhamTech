import { Router } from "express";
import * as controller from "./location.controller.js";

const router = Router();

router.get("/provinces", controller.getProvinces);
router.get("/provinces/:code/wards", controller.getWards);

export default router;
