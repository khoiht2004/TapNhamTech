export type CartItem = {
  productId: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  /** Giá thực trả (đã tính khuyến mãi) */
  unitPrice: number;
  quantity: number;
};
