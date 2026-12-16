const currency = new Intl.NumberFormat("vi-VN");

/** 24990000 → "24.990.000₫" */
export const formatPrice = (value: number) => `${currency.format(value)}₫`;
