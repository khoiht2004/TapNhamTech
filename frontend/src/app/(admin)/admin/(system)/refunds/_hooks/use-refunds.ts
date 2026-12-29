import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import { getErrorMessage } from "@/services/base-query";
import { useCompleteRefundMutation, useGetRefundsQuery } from "@/services/payment.service";
import type { RefundRequest, RefundStatus } from "@/types";
import { completeRefundSchema, type CompleteRefundForm } from "@/validations/bank.schema";
import { formatPrice } from "@/utils/format";

/** Danh sách yêu cầu hoàn tiền: lọc, tìm, phân trang, hoàn tất */
export function useRefunds() {
  const [status, setStatus] = useState<RefundStatus | "all">("PENDING");
  const [keyword, setKeyword] = useState("");
  const search = useDebounce(keyword.trim());
  const [page, setPage] = useState(1);
  const query = useGetRefundsQuery(
    { status, page, limit: 10, ...(search && { search }) },
    { refetchOnMountOrArgChange: true },
  );

  const [completing, setCompleting] = useState<RefundRequest | null>(null);
  const [complete, { isLoading: isCompleting }] = useCompleteRefundMutation();
  const form = useForm<CompleteRefundForm>({
    resolver: zodResolver(completeRefundSchema),
    defaultValues: { note: "" },
  });

  const openComplete = (refund: RefundRequest) => {
    form.reset({ note: "" });
    setCompleting(refund);
  };

  const submitComplete = form.handleSubmit(async ({ note }) => {
    if (!completing) return;
    try {
      await complete({ id: completing.id, note }).unwrap();
      toast.success(`Đã ghi nhận hoàn ${formatPrice(completing.amount)}`);
      setCompleting(null);
    } catch (error) {
      form.setError("note", { message: getErrorMessage(error, "Không cập nhật được yêu cầu") });
    }
  });

  return {
    data: query.data,
    isFetching: query.isFetching,
    isError: query.isError,
    refetch: () => void query.refetch(),
    status,
    changeStatus: (s: RefundStatus | "all") => {
      setStatus(s);
      setPage(1);
    },
    keyword,
    changeKeyword: (value: string) => {
      setKeyword(value);
      setPage(1);
    },
    setPage,
    completing,
    openComplete,
    closeComplete: () => setCompleting(null),
    form,
    submitComplete,
    isCompleting,
  };
}
