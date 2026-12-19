export type CartItem = {
  /** Khóa của dòng giỏ hàng: id variant nếu đã chọn phiên bản, ngược lại id sản phẩm */
  lineId: string;
  productId: string;
  variantId?: string;
  /** "256GB - Đen" */
  variantName?: string;
  name: string;
  slug: string;
  thumbnailUrl: string | null;
  /** Giá thực trả (đã tính khuyến mãi) */
  unitPrice: number;
  quantity: number;
};
