import { z } from "zod";
import { adminListBase } from "@src/modules/admin/admin.schema.js";

/**
 * Body webhook SePay (docs.sepay.vn/tich-hop-webhooks.html). Chỉ kiểm tra các trường dùng tới,
 * giữ nguyên phần còn lại trong cột raw để đối soát.
 */
export const sepayWebhookSchema = z.looseObject({
  id: z.coerce.number().int().positive(),
  gateway: z.string().nullish(),
  transactionDate: z.string().nullish(),
  accountNumber: z.string().nullish(),
  code: z.string().nullish(),
  content: z.string().nullish(),
  transferType: z.string(),
  transferAmount: z.coerce.number().nonnegative(),
  referenceCode: z.string().nullish(),
  description: z.string().nullish(),
});
export type SepayWebhookDto = z.infer<typeof sepayWebhookSchema>;

export const listBankTransactionsQuerySchema = z.object({
  ...adminListBase,
  status: z.enum(["all", "MATCHED", "UNMATCHED", "IGNORED", "REFUND"]).default("UNMATCHED"),
});
export type ListBankTransactionsQuery = z.infer<typeof listBankTransactionsQuerySchema>;

export const matchTransactionSchema = z.object({
  orderCode: z.string().trim().min(6, "Nhập mã đơn").max(20),
});

export const ignoreTransactionSchema = z.object({
  note: z.string().trim().min(3, "Nhập lý do bỏ qua").max(255),
});
