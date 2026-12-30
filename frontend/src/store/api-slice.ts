import { createApi } from "@reduxjs/toolkit/query/react";
import { axiosBaseQuery } from "@/services/base-query";

/**
 * API gốc, rỗng. Mỗi feature tự inject endpoint ở services/*.service.ts
 * (code-splitting: chưa import service nào thì endpoint đó chưa tồn tại).
 */
export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: axiosBaseQuery,
  tagTypes: [
    "User",
    "Cart",
    "Address",
    "Order",
    "Coupon",
    "Checkout",
    "BankAccount",
    "BankTransaction",
    "Refund",
    // Dữ liệu trang bán hàng bị ảnh hưởng khi admin sửa sản phẩm, flash sale
    "Catalog",
    "Store",
    "AdminOrder",
    "AdminProduct",
    "AdminCategory",
    "AdminBrand",
    "FlashSale",
    "AdminCoupon",
    "AdminUser",
    "AdminRole",
    "AdminNotification",
    "AdminQueue",
    "AdminAuditLog",
  ],
  endpoints: () => ({}),
});
