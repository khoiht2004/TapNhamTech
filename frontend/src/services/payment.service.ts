import { apiSlice } from "@/store/api-slice";
import type {
  BankAccount,
  BankAccountBody,
  SandboxTransferMode,
  SandboxTransferResult,
  BankTransactionList,
  BankTransactionParams,
  RefundList,
  RefundParams,
  PaymentMethods,
  TransferInfo,
} from "@/types";
import { unwrapData } from "./base-query";

/** Thanh toán chuyển khoản: phía khách và phía admin */
export const paymentService = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getPaymentMethods: builder.query<PaymentMethods, void>({
      query: () => "/orders/payment-methods",
      transformResponse: unwrapData<PaymentMethods>,
      providesTags: ["BankAccount"],
    }),
    /** userId chỉ để tách cache theo tài khoản */
    getTransferInfo: builder.query<TransferInfo, { userId: string; orderId: string }>({
      query: ({ orderId }) => `/orders/${encodeURIComponent(orderId)}/payment`,
      transformResponse: unwrapData<TransferInfo>,
    }),

    sandboxTransfer: builder.mutation<
      SandboxTransferResult,
      { orderId: string; mode: SandboxTransferMode }
    >({
      query: ({ orderId, mode }) => ({
        url: `/orders/${encodeURIComponent(orderId)}/payment/sandbox/transfer`,
        method: "POST",
        body: { mode },
      }),
      transformResponse: unwrapData<SandboxTransferResult>,
    }),
    sandboxExpire: builder.mutation<{ expired: boolean }, string>({
      query: (orderId) => ({
        url: `/orders/${encodeURIComponent(orderId)}/payment/sandbox/expire`,
        method: "POST",
      }),
      transformResponse: unwrapData<{ expired: boolean }>,
    }),

    getBankAccount: builder.query<BankAccount | null, void>({
      query: () => "/admin/bank/account",
      transformResponse: unwrapData<BankAccount | null>,
      providesTags: ["BankAccount"],
    }),
    saveBankAccount: builder.mutation<BankAccount, BankAccountBody>({
      query: (body) => ({ url: "/admin/bank/account", method: "PUT", body }),
      transformResponse: unwrapData<BankAccount>,
      invalidatesTags: ["BankAccount", "AdminAuditLog"],
    }),
    getBankTransactions: builder.query<BankTransactionList, BankTransactionParams>({
      query: (params) => ({ url: "/admin/bank/transactions", params }),
      transformResponse: unwrapData<BankTransactionList>,
      providesTags: ["BankTransaction"],
    }),
    matchBankTransaction: builder.mutation<null, { id: string; orderCode: string }>({
      query: ({ id, orderCode }) => ({
        url: `/admin/bank/transactions/${id}/match`,
        method: "POST",
        body: { orderCode },
      }),
      invalidatesTags: [
        "BankTransaction",
        "AdminOrder",
        "Refund",
        "AdminNotification",
        "AdminAuditLog",
      ],
    }),
    ignoreBankTransaction: builder.mutation<null, { id: string; note: string }>({
      query: ({ id, note }) => ({
        url: `/admin/bank/transactions/${id}/ignore`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["BankTransaction", "AdminAuditLog"],
    }),
    refundBankTransaction: builder.mutation<null, { id: string; note: string }>({
      query: ({ id, note }) => ({
        url: `/admin/bank/transactions/${id}/refund`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["BankTransaction", "Refund", "AdminNotification", "AdminAuditLog"],
    }),

    getRefunds: builder.query<RefundList, RefundParams>({
      query: (params) => ({ url: "/admin/refunds", params }),
      transformResponse: unwrapData<RefundList>,
      providesTags: ["Refund"],
    }),
    completeRefund: builder.mutation<null, { id: string; note: string }>({
      query: ({ id, note }) => ({
        url: `/admin/refunds/${id}/complete`,
        method: "POST",
        body: { note },
      }),
      invalidatesTags: ["Refund", "AdminOrder", "AdminAuditLog"],
    }),
  }),
});

export const {
  useGetPaymentMethodsQuery,
  useGetTransferInfoQuery,
  useGetBankAccountQuery,
  useSaveBankAccountMutation,
  useGetBankTransactionsQuery,
  useMatchBankTransactionMutation,
  useIgnoreBankTransactionMutation,
  useRefundBankTransactionMutation,
  useGetRefundsQuery,
  useCompleteRefundMutation,
  useSandboxTransferMutation,
  useSandboxExpireMutation,
} = paymentService;
