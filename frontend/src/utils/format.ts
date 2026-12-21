const currency = new Intl.NumberFormat("vi-VN");

/** 24990000 → "24.990.000₫" */
export const formatPrice = (value: number) => `${currency.format(value)}₫`;

const compact = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

/** 887500000 → "887,5tr" */
export const formatMillions = (value: number) => `${compact.format(value / 1_000_000)}tr`;

/** Bỏ dấu tiếng Việt + chữ thường, để tìm "dien thoai" ra "Điện thoại" */
export const normalizeText = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase().trim();
