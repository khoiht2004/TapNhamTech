import type { Pagination } from "./catalog";
import type { OrderStatus, PaymentStatus } from "./order";

/** GET /orders/payment-methods */
export type PaymentMethods = {
  cod: boolean;
  bankTransfer: boolean;
  holdMinutes: number;
  /** Backend bật PAYMENT_SANDBOX: hiện nút giả lập trên trang chuyển khoản */
  sandbox: boolean;
};

export type SandboxTransferMode = "full" | "half";
/** Kết quả xử lý giống webhook SePay */
export type SandboxTransferResult = {
  result: "matched" | "unmatched" | "duplicate" | "ignored";
  note?: string;
  orderCode?: string;
};

/** GET /orders/:id/payment */
export type TransferInfo = {
  orderCode: string;
  orderStatus: OrderStatus;
  status: PaymentStatus;
  amount: number;
  /** Nội dung chuyển khoản khách phải ghi */
  content: string;
  expiresAt: string | null;
  bank: {
    bankName: string;
    accountNumber: string;
    accountName: string;
    branch: string | null;
  } | null;
  /** Đường dẫn ảnh QR trên API (ghép với env.apiUrl), null = shop chưa cấu hình tài khoản */
  qrPath: string | null;
};

/** GET/PUT /admin/bank/account */
export type BankAccount = {
  bankCode: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  branch: string | null;
  transferPrefix: string;
  updatedAt: string;
};

export type BankAccountBody = Omit<BankAccount, "updatedAt" | "branch"> & { branch?: string };

export type BankTransactionStatus = "MATCHED" | "UNMATCHED" | "IGNORED" | "REFUND";

export type BankTransaction = {
  id: string;
  gateway: string | null;
  amount: number;
  content: string;
  referenceCode: string | null;
  transactionDate: string | null;
  status: BankTransactionStatus;
  note: string | null;
  createdAt: string;
  order: { id: string; code: string } | null;
};

export type BankTransactionList = {
  items: BankTransaction[];
  pagination: Pagination;
  unmatchedCount: number;
};

export type BankTransactionParams = {
  status?: BankTransactionStatus | "all";
  search?: string;
  page?: number;
  limit?: number;
};

// ─── Hoàn tiền ────

export type RefundStatus = "PENDING" | "DONE";

/** Khoản hoàn gắn với 1 đơn (chi tiết đơn admin / khách) */
export type OrderRefund = {
  id?: string;
  amount: number;
  status: RefundStatus;
  reason?: string;
  note?: string | null;
  processedAt: string | null;
};

/** GET /admin/refunds */
export type RefundRequest = {
  id: string;
  amount: number;
  reason: string;
  status: RefundStatus;
  note: string | null;
  createdAt: string;
  processedAt: string | null;
  processedBy: string | null;
  order: { id: string; code: string; recipientName: string; phone: string } | null;
  bankTransaction: {
    content: string;
    referenceCode: string | null;
    gateway: string | null;
    transactionDate: string | null;
  } | null;
};

export type RefundList = { items: RefundRequest[]; pagination: Pagination; pendingCount: number };

export type RefundParams = {
  status?: RefundStatus | "all";
  search?: string;
  page?: number;
  limit?: number;
};
