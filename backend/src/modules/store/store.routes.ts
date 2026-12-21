import { Router, type Request, type Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { storeService } from "./store.service.js";

// PUBLIC: thông tin hiển thị ở header, footer
const router = Router();

router.get("/info", async (_req: Request, res: Response) => {
  const [info, stores] = await Promise.all([storeService.getInfo(), storeService.listActive()]);
  res.success(HttpStatus.OK, { ...info, stores });
});

export default router;
