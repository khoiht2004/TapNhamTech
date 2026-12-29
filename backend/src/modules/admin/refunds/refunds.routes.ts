import { Router, type Request, type Response } from "express";
import { z } from "zod";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth, validate } from "@src/middlewares/index.js";
import { refundService } from "@src/modules/refund/refund.service.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { adminListBase } from "../admin.schema.js";

const listRefundsQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", "PENDING", "DONE"]).default("PENDING"),
});

const completeRefundSchema = z.object({
  note: z.string().trim().min(3, "Ghi mã giao dịch hoặc cách đã hoàn").max(255),
});

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  res.success(HttpStatus.OK, await refundService.list(parseQuery(listRefundsQuerySchema, req.query)));
});

router.post(
  "/:id/complete",
  validate(completeRefundSchema),
  async (req: Request<{ id: string }, {}, { note: string }>, res: Response) => {
    await refundService.complete(getAuth(req as unknown as Request).user.id, req.params.id, req.body.note);
    res.success(HttpStatus.OK, null);
  },
);

export default router;
