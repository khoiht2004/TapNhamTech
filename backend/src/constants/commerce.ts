/** Số lượng tối đa của 1 phiên bản trong 1 đơn */
export const MAX_QUANTITY_PER_LINE = 10;

export const FREE_SHIPPING_FROM = 500_000;
export const SHIPPING_FEE = 30_000;

export const MAX_ADDRESSES_PER_USER = 20;

export const LOW_STOCK_THRESHOLD = 5;

/** Dưới ngưỡng này mới hiện số lượng tồn kho trên storefront; từ ngưỡng trở lên chỉ hiện "Còn hàng" */
export const CLIENT_LOW_STOCK_THRESHOLD = 10;

/** Chuyển khoản: giữ hàng chờ khách trả tiền (phút). Quá hạn → cron hủy đơn, trả kho */
export const BANK_TRANSFER_HOLD_MINUTES = 30;
