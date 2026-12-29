/** 1 dòng hàng, giá luôn lấy giá hiện tại từ server */
export type PurchaseLine = {
  variantId: string;
  productId: string;
  name: string;
  slug: string;
  /** "256GB - Đen" */
  variantName: string;
  thumbnailUrl: string | null;
  /** Giá gốc */
  price: number;
  /** Giá thực trả (đã tính khuyến mãi) */
  unitPrice: number;
  isFlashSale: boolean;
  quantity: number;
  /** 0 = hết hàng/ngừng bán; nhỏ hơn quantity = kho không còn đủ */
  maxQuantity: number;
};

export type CartItem = PurchaseLine & { id: string };

/** GET /cart */
export type Cart = { items: CartItem[]; totalQuantity: number; subtotal: number };

/** Gửi variantId, hoặc productId để server tự chọn phiên bản mặc định */
export type AddCartItemBody =
  { variantId: string; quantity: number } | { productId: string; quantity?: number };
