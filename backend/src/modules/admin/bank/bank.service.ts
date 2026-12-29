import type { Prisma } from "@generated/prisma/client.js";
import { prisma } from "@src/lib/prisma.js";
import type { ListBankTransactionsQuery } from "@src/modules/payment/payment.schema.js";
import { toPagination } from "../admin.schema.js";

class AdminBankService {
  async listTransactions({ status, search, page, limit }: ListBankTransactionsQuery) {
    const where: Prisma.BankTransactionWhereInput = {
      ...(status !== "all" && { status }),
      ...(search && {
        OR: [{ content: { contains: search } }, { referenceCode: { contains: search } }],
      }),
    };
    const [rows, total, unmatched] = await Promise.all([
      prisma.bankTransaction.findMany({
        where,
        orderBy: { id: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          publicId: true,
          gateway: true,
          amount: true,
          content: true,
          referenceCode: true,
          transactionDate: true,
          status: true,
          note: true,
          createdAt: true,
          payment: { select: { order: { select: { publicId: true, code: true } } } },
        },
      }),
      prisma.bankTransaction.count({ where }),
      prisma.bankTransaction.count({ where: { status: "UNMATCHED" } }),
    ]);
    return {
      items: rows.map(({ publicId, amount, payment, ...t }) => ({
        id: publicId,
        ...t,
        amount: Number(amount),
        order: payment && { id: payment.order.publicId, code: payment.order.code },
      })),
      pagination: toPagination(page, limit, total),
      unmatchedCount: unmatched,
    };
  }
}

export const adminBankService = new AdminBankService();
