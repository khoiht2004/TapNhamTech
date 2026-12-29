import { BanIcon, CheckCircle2Icon, CircleHelpIcon, Undo2Icon } from "lucide-react";
import type { StatusStyle } from "@/config/admin-status";
import type { BankTransactionStatus, RefundStatus } from "@/types";

/** Ngân hàng phổ biến, `code` theo chuẩn VietQR (dùng để dựng ảnh QR) */
export const BANK_OPTIONS = [
  { code: "VCB", name: "Vietcombank" },
  { code: "TCB", name: "Techcombank" },
  { code: "MB", name: "MB Bank" },
  { code: "ACB", name: "ACB" },
  { code: "BIDV", name: "BIDV" },
  { code: "ICB", name: "VietinBank" },
  { code: "VBA", name: "Agribank" },
  { code: "VPB", name: "VPBank" },
  { code: "TPB", name: "TPBank" },
  { code: "STB", name: "Sacombank" },
  { code: "VIB", name: "VIB" },
  { code: "HDB", name: "HDBank" },
  { code: "OCB", name: "OCB" },
  { code: "MSB", name: "MSB" },
  { code: "SHB", name: "SHB" },
  { code: "SEAB", name: "SeABank" },
  { code: "EIB", name: "Eximbank" },
  { code: "LPB", name: "LPBank" },
  { code: "NAB", name: "Nam A Bank" },
  { code: "BAB", name: "Bac A Bank" },
];

export const bankNameOf = (code: string) => BANK_OPTIONS.find((b) => b.code === code)?.name ?? code;

export const BANK_TX_STATUS: Record<BankTransactionStatus, StatusStyle> = {
  UNMATCHED: { label: "Chưa khớp", icon: CircleHelpIcon, className: "bg-warning/15 text-warning" },
  MATCHED: {
    label: "Đã khớp đơn",
    icon: CheckCircle2Icon,
    className: "bg-success-container text-success",
  },
  IGNORED: {
    label: "Đã bỏ qua",
    icon: BanIcon,
    className: "bg-surface-high text-on-surface-variant",
  },
  REFUND: {
    label: "Chuyển hoàn tiền",
    icon: Undo2Icon,
    className: "bg-primary/10 text-primary",
  },
};

export const BANK_TX_FILTERS: { value: BankTransactionStatus | "all"; label: string }[] = [
  { value: "UNMATCHED", label: "Chưa khớp" },
  { value: "MATCHED", label: "Đã khớp đơn" },
  { value: "IGNORED", label: "Đã bỏ qua" },
  { value: "REFUND", label: "Chuyển hoàn tiền" },
  { value: "all", label: "Tất cả giao dịch" },
];

export const REFUND_STATUS: Record<RefundStatus, StatusStyle> = {
  PENDING: {
    label: "Chờ hoàn tiền",
    icon: CircleHelpIcon,
    className: "bg-warning/15 text-warning",
  },
  DONE: {
    label: "Đã hoàn tiền",
    icon: CheckCircle2Icon,
    className: "bg-success-container text-success",
  },
};

export const REFUND_FILTERS: { value: RefundStatus | "all"; label: string }[] = [
  { value: "PENDING", label: "Chờ hoàn tiền" },
  { value: "DONE", label: "Đã hoàn tiền" },
  { value: "all", label: "Tất cả" },
];
