import { z } from "zod";

/** Khớp bankAccountSchema ở backend */
export const bankAccountSchema = z.object({
  bankCode: z.string().min(2, "Chọn ngân hàng"),
  accountNumber: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z]{4,30}$/, "Số tài khoản chỉ gồm chữ và số, 4–30 ký tự"),
  accountName: z
    .string()
    .trim()
    .min(2, "Nhập tên chủ tài khoản")
    .max(100)
    .refine((v) => /^[A-Za-z0-9 ]+$/.test(v), "Viết không dấu, đúng như trên app ngân hàng"),
  branch: z.string().trim().max(100),
  transferPrefix: z
    .string()
    .trim()
    .refine((v) => /^[A-Za-z]{2,10}$/.test(v), "Tiền tố gồm 2–10 chữ cái, không dấu"),
});
export type BankAccountForm = z.infer<typeof bankAccountSchema>;

export const matchTransactionSchema = z.object({
  orderCode: z.string().trim().min(6, "Nhập mã đơn"),
});
export type MatchTransactionForm = z.infer<typeof matchTransactionSchema>;

export const ignoreTransactionSchema = z.object({
  note: z.string().trim().min(3, "Nhập lý do (ít nhất 3 ký tự)").max(255),
});
export type IgnoreTransactionForm = z.infer<typeof ignoreTransactionSchema>;

export const completeRefundSchema = z.object({
  note: z.string().trim().min(3, "Ghi mã giao dịch hoàn hoặc cách đã hoàn").max(255),
});
export type CompleteRefundForm = z.infer<typeof completeRefundSchema>;
