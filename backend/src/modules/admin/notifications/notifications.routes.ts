import { Router, type Request, type Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth } from "@src/middlewares/index.js";
import { notificationService } from "@src/modules/notification/notification.service.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const { user } = getAuth(req);
  const cursor = typeof req.query.cursor === "string" && req.query.cursor ? req.query.cursor : undefined;
  res.success(HttpStatus.OK, await notificationService.list(user.id, user.role, cursor));
});

router.get("/unread", async (req: Request, res: Response) => {
  const { user } = getAuth(req);
  res.success(HttpStatus.OK, await notificationService.unreadSummary(user.id, user.role));
});

router.post("/read-all", async (req: Request, res: Response) => {
  const { user } = getAuth(req);
  await notificationService.markAllRead(user.id, user.role);
  res.success(HttpStatus.OK, null);
});

router.post("/:id/read", async (req: Request<{ id: string }>, res: Response) => {
  const { user } = getAuth(req as unknown as Request);
  await notificationService.markRead(user.id, user.role, req.params.id);
  res.success(HttpStatus.OK, null);
});

export default router;
