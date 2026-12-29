import { z } from "zod";
import { prisma } from "@src/lib/prisma.js";
import { audit, diff } from "@src/modules/audit/audit.js";

/** Ảnh QR VietQR do SePay dựng sẵn (docs.sepay.vn: tạo QR code VietQR động) */
const QR_IMAGE_BASE = "https://qr.sepay.vn/img";

const upper = (v: string) => v.trim().toUpperCase();

export const bankAccountSchema = z.object({
  bankCode: z.string().trim().min(2, "Chọn ngân hàng").max(20).transform(upper),
  bankName: z.string().trim().min(2, "Nhập tên ngân hàng").max(100),
  accountNumber: z
    .string()
    .trim()
    .regex(/^[0-9A-Za-z]{4,30}$/, "Số tài khoản chỉ gồm chữ và số, 4–30 ký tự"),
  // Tên chủ tài khoản: in hoa không dấu như trên app ngân hàng
  accountName: z
    .string()
    .trim()
    .min(2, "Nhập tên chủ tài khoản")
    .max(100)
    .transform(upper)
    .refine((v) => /^[A-Z0-9 ]+$/.test(v), "Tên chủ tài khoản viết in hoa, không dấu"),
  branch: z.string().trim().max(100).optional().transform((v) => v || null),
  transferPrefix: z
    .string()
    .trim()
    .transform(upper)
    .refine((v) => /^[A-Z]{2,10}$/.test(v), "Tiền tố gồm 2–10 chữ cái, không dấu"),
});
export type BankAccountDto = z.infer<typeof bankAccountSchema>;

const publicFields = {
  bankCode: true,
  bankName: true,
  accountNumber: true,
  accountName: true,
  branch: true,
  transferPrefix: true,
  updatedAt: true,
} as const;

class BankAccountService {
  /** Tài khoản đang nhận chuyển khoản, null = chưa cấu hình (chuyển khoản tắt) */
  getActive() {
    return prisma.bankAccount.findFirst({
      where: { isActive: true },
      orderBy: { id: "desc" },
      select: publicFields,
    });
  }

  /** Chỉ dùng 1 tài khoản: có rồi thì sửa, chưa có thì tạo */
  async save(adminId: number, dto: BankAccountDto) {
    return prisma.$transaction(async (tx) => {
      const current = await tx.bankAccount.findFirst({
        where: { isActive: true },
        orderBy: { id: "desc" },
      });
      const saved = current
        ? await tx.bankAccount.update({ where: { id: current.id }, data: dto, select: publicFields })
        : await tx.bankAccount.create({ data: dto, select: publicFields });

      const fields = ["bankCode", "bankName", "accountNumber", "accountName", "branch", "transferPrefix"] as const;
      await audit(tx, {
        actorId: adminId,
        action: "payment.bank_account_updated",
        entityType: "bank_account",
        summary: `Cập nhật tài khoản nhận chuyển khoản ${dto.bankName} ${dto.accountNumber}`,
        changes: current ? diff(current, dto, [...fields]) : undefined,
      });
      return saved;
    });
  }

  qrUrl(account: { bankCode: string; accountNumber: string }, amount: number, content: string) {
    const params = new URLSearchParams({
      acc: account.accountNumber,
      bank: account.bankCode,
      amount: String(amount),
      des: content,
      template: "compact",
    });
    return `${QR_IMAGE_BASE}?${params}`;
  }
}

export const bankAccountService = new BankAccountService();
