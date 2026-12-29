import { Router, type Request, type Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { adminQueuesService, listQueuesQuerySchema } from "./queues.service.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  res.success(HttpStatus.OK, await adminQueuesService.list(parseQuery(listQueuesQuerySchema, req.query)));
});

router.get("/stats", async (_req: Request, res: Response) => {
  res.success(HttpStatus.OK, await adminQueuesService.stats());
});

router.post("/:id/retry", async (req: Request<{ id: string }>, res: Response) => {
  await adminQueuesService.retry(getAuth(req as unknown as Request).user.id, req.params.id);
  res.success(HttpStatus.OK, null);
});

router.post("/:id/cancel", async (req: Request<{ id: string }>, res: Response) => {
  await adminQueuesService.cancel(getAuth(req as unknown as Request).user.id, req.params.id);
  res.success(HttpStatus.OK, null);
});

export default router;
