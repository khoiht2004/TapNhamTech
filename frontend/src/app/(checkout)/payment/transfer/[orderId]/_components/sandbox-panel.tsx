"use client";

import { FlaskConicalIcon, Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/services/base-query";
import { useSandboxExpireMutation, useSandboxTransferMutation } from "@/services/payment.service";
import type { SandboxTransferMode } from "@/types";

/**
 * Chỉ hiện khi backend bật PAYMENT_SANDBOX. Giả lập SePay báo tiền về,
 * kết quả xử lý y như webhook thật (đủ → tự sang trang thành công, thiếu → chờ shop kiểm tra).
 */
export function SandboxPanel({ orderId, onDone }: { orderId: string; onDone: () => void }) {
  const [transfer, transferState] = useSandboxTransferMutation();
  const [expire, expireState] = useSandboxExpireMutation();
  const busy = transferState.isLoading || expireState.isLoading;

  const simulate = async (mode: SandboxTransferMode) => {
    try {
      const res = await transfer({ orderId, mode }).unwrap();
      if (res.result === "matched") toast.success("Đã giả lập chuyển khoản đủ");
      else toast.warning(res.note ?? "Giao dịch chưa khớp đơn");
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err, "Không giả lập được giao dịch"));
    }
  };

  const expireNow = async () => {
    try {
      await expire(orderId).unwrap();
      onDone();
    } catch (err) {
      toast.error(getErrorMessage(err, "Không cho hết hạn được"));
    }
  };

  return (
    <div className="border-outline-variant flex flex-col gap-3 rounded-lg border border-dashed p-4 text-sm">
      <p className="flex items-center gap-2 font-medium">
        <FlaskConicalIcon className="text-primary size-4" aria-hidden />
        Môi trường test: giả lập giao dịch, không cần chuyển tiền thật
      </p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button className="h-11 sm:flex-1" disabled={busy} onClick={() => simulate("full")}>
          {transferState.isLoading && transferState.originalArgs?.mode === "full" && (
            <Loader2Icon className="animate-spin" />
          )}
          Chuyển khoản đủ
        </Button>
        <Button
          variant="outline"
          className="h-11 sm:flex-1"
          disabled={busy}
          onClick={() => simulate("half")}
        >
          {transferState.isLoading && transferState.originalArgs?.mode === "half" && (
            <Loader2Icon className="animate-spin" />
          )}
          Chuyển khoản thiếu (50%)
        </Button>
        <Button variant="outline" className="h-11 sm:flex-1" disabled={busy} onClick={expireNow}>
          {expireState.isLoading && <Loader2Icon className="animate-spin" />}
          Hết hạn ngay
        </Button>
      </div>
    </div>
  );
}
