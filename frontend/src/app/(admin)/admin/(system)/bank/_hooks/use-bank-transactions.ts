import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { getErrorMessage } from "@/services/base-query";
import {
  useGetBankTransactionsQuery,
  useIgnoreBankTransactionMutation,
  useMatchBankTransactionMutation,
  useRefundBankTransactionMutation,
} from "@/services/payment.service";
import type { BankTransaction, BankTransactionStatus } from "@/types";
import {
  ignoreTransactionSchema,
  matchTransactionSchema,
  type IgnoreTransactionForm,
  type MatchTransactionForm,
} from "@/validations/bank.schema";

/** Giao dịch SePay báo về: lọc, phân trang, gán đơn / bỏ qua */
export function useBankTransactions() {
  const [status, setStatus] = useState<BankTransactionStatus | "all">("UNMATCHED");
  const [page, setPage] = useState(1);
  const query = useGetBankTransactionsQuery(
    { status, page, limit: 10 },
    { refetchOnMountOrArgChange: true },
  );

  const [matching, setMatching] = useState<BankTransaction | null>(null);
  /** Bỏ qua hoặc chuyển hoàn tiền: cùng 1 form ghi lý do */
  const [noting, setNoting] = useState<{ tx: BankTransaction; kind: "ignore" | "refund" } | null>(
    null,
  );
  const [match, { isLoading: isMatching }] = useMatchBankTransactionMutation();
  const [ignore, { isLoading: isIgnoring }] = useIgnoreBankTransactionMutation();
  const [refund, { isLoading: isRefunding }] = useRefundBankTransactionMutation();

  const matchForm = useForm<MatchTransactionForm>({
    resolver: zodResolver(matchTransactionSchema),
    defaultValues: { orderCode: "" },
  });
  const ignoreForm = useForm<IgnoreTransactionForm>({
    resolver: zodResolver(ignoreTransactionSchema),
    defaultValues: { note: "" },
  });

  const openMatch = (tx: BankTransaction) => {
    // Gợi ý sẵn mã đơn nếu nội dung có dãy 12 số
    matchForm.reset({ orderCode: tx.content.match(/(?<!\d)\d{12}(?!\d)/)?.[0] ?? "" });
    setMatching(tx);
  };
  const openNote = (tx: BankTransaction, kind: "ignore" | "refund") => {
    ignoreForm.reset({ note: "" });
    setNoting({ tx, kind });
  };

  const submitMatch = matchForm.handleSubmit(async ({ orderCode }) => {
    if (!matching) return;
    try {
      await match({ id: matching.id, orderCode }).unwrap();
      toast.success(`Đã xác nhận thanh toán cho đơn #${orderCode.replace(/^#/, "")}`);
      setMatching(null);
    } catch (error) {
      matchForm.setError("orderCode", {
        message: getErrorMessage(error, "Không gán được giao dịch"),
      });
    }
  });

  const submitNote = ignoreForm.handleSubmit(async ({ note }) => {
    if (!noting) return;
    const isRefund = noting.kind === "refund";
    try {
      await (isRefund ? refund : ignore)({ id: noting.tx.id, note }).unwrap();
      toast.success(isRefund ? "Đã thêm vào danh sách hoàn tiền" : "Đã bỏ qua giao dịch");
      setNoting(null);
    } catch (error) {
      toast.error(
        getErrorMessage(
          error,
          isRefund ? "Không chuyển sang hoàn tiền được" : "Không bỏ qua được giao dịch",
        ),
      );
    }
  });

  return {
    data: query.data,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: () => void query.refetch(),
    status,
    changeStatus: (s: BankTransactionStatus | "all") => {
      setStatus(s);
      setPage(1);
    },
    setPage,
    matching,
    openMatch,
    closeMatch: () => setMatching(null),
    matchForm,
    submitMatch,
    isMatching,
    noting,
    openIgnore: (tx: BankTransaction) => openNote(tx, "ignore"),
    openRefund: (tx: BankTransaction) => openNote(tx, "refund"),
    closeNote: () => setNoting(null),
    ignoreForm,
    submitNote,
    isNoting: isIgnoring || isRefunding,
  };
}
