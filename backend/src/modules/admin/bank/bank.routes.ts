import { Router, type Request, type Response } from "express";
import { HttpStatus } from "@src/constants/index.js";
import { getAuth, validate } from "@src/middlewares/index.js";
import { bankAccountSchema, bankAccountService, type BankAccountDto } from "@src/modules/payment/bank-account.service.js";
import {
  ignoreTransactionSchema,
  listBankTransactionsQuerySchema,
  matchTransactionSchema,
} from "@src/modules/payment/payment.schema.js";
import { paymentService } from "@src/modules/payment/payment.service.js";
import { parseQuery } from "@src/utils/parse-query.js";
import { adminBankService } from "./bank.service.js";

const router = Router();
const adminIdOf = (req: unknown) => getAuth(req as Request).user.id;

router.get("/account", async (_req: Request, res: Response) => {
  res.success(HttpStatus.OK, await bankAccountService.getActive());
});

router.put("/account", validate(bankAccountSchema), async (req: Request<{}, {}, BankAccountDto>, res: Response) => {
  res.success(HttpStatus.OK, await bankAccountService.save(adminIdOf(req), req.body));
});

router.get("/transactions", async (req: Request, res: Response) => {
  res.success(HttpStatus.OK, await adminBankService.listTransactions(parseQuery(listBankTransactionsQuerySchema, req.query)));
});

router.post(
  "/transactions/:id/match",
  validate(matchTransactionSchema),
  async (req: Request<{ id: string }, {}, { orderCode: string }>, res: Response) => {
    await paymentService.matchTransaction(adminIdOf(req), req.params.id, req.body.orderCode);
    res.success(HttpStatus.OK, null);
  },
);

router.post(
  "/transactions/:id/ignore",
  validate(ignoreTransactionSchema),
  async (req: Request<{ id: string }, {}, { note: string }>, res: Response) => {
    await paymentService.ignoreTransaction(adminIdOf(req), req.params.id, req.body.note);
    res.success(HttpStatus.OK, null);
  },
);

router.post(
  "/transactions/:id/refund",
  validate(ignoreTransactionSchema),
  async (req: Request<{ id: string }, {}, { note: string }>, res: Response) => {
    await paymentService.refundTransaction(adminIdOf(req), req.params.id, req.body.note);
    res.success(HttpStatus.OK, null);
  },
);

export default router;
