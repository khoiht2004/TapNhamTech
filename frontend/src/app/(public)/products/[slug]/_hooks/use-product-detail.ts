import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { routes } from "@/config/routes";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { useRequireLogin } from "@/hooks/use-login-prompt";
import { useGetProductQuery } from "@/services/catalog.service";
import { getErrorMessage } from "@/services/base-query";
import type { ProductDetail, ProductVariant } from "@/types";

const MAX_QUANTITY_PER_ORDER = 10;

/**
 * Chọn phiên bản theo từng nhóm thuộc tính.
 * Đổi 1 giá trị → ưu tiên variant khớp mọi lựa chọn còn lại; không có thì lấy variant
 * đầu tiên có giá trị đó (ưu tiên còn hàng) để người dùng không bao giờ bị "kẹt".
 */
function findVariant(product: ProductDetail, wanted: Record<string, string>, changedCode: string) {
  const matches = (v: ProductVariant, keys: string[]) =>
    keys.every((k) => v.options[k] === wanted[k]);
  const allKeys = Object.keys(wanted);
  const byStock = (list: ProductVariant[]) =>
    [...list].sort((a, b) => Number(b.stock > 0) - Number(a.stock > 0));
  return (
    byStock(product.variants.filter((v) => matches(v, allKeys)))[0] ??
    byStock(product.variants.filter((v) => matches(v, [changedCode])))[0]
  );
}

/** Giá flash sale chỉ áp dụng cho số suất còn lại */
const maxQuantityOf = ({ stock, flashSale }: ProductVariant) =>
  Math.min(stock, MAX_QUANTITY_PER_ORDER, flashSale ? flashSale.quantity - flashSale.soldCount : Infinity);

export function useProductDetail(slug: string) {
  const { data: product, isLoading, isError, error, refetch } = useGetProductQuery(slug);
  const { addToCart: addItem, isAdding } = useAddToCart();
  const requireLogin = useRequireLogin();
  const router = useRouter();

  // Lưu id variant người dùng chọn; null = dùng variant mặc định từ API
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);

  const variant = useMemo(() => {
    if (!product) return undefined;
    const id = pickedId ?? product.defaultVariantId;
    return product.variants.find((v) => v.id === id) ?? product.variants[0];
  }, [product, pickedId]);

  const maxQuantity = variant ? maxQuantityOf(variant) : 0;

  /** Giá trị nào của nhóm `code` còn ghép được với các lựa chọn hiện tại (để làm mờ lựa chọn không có) */
  const isOptionAvailable = (code: string, slugValue: string) => {
    if (!product || !variant) return false;
    return product.variants.some(
      (v) =>
        v.options[code] === slugValue &&
        Object.entries(variant.options).every(([k, val]) => k === code || v.options[k] === val),
    );
  };

  const selectOption = (code: string, slugValue: string) => {
    if (!product || !variant) return;
    const next = findVariant(product, { ...variant.options, [code]: slugValue }, code);
    if (!next) return;
    setPickedId(next.id);
    // Giữ số lượng trong giới hạn tồn kho của phiên bản mới
    setQuantity((q) => Math.max(1, Math.min(q, maxQuantityOf(next))));
  };

  const changeQuantity = (value: number) =>
    setQuantity(Math.max(1, Math.min(value, Math.max(maxQuantity, 1))));

  const addToCart = () => {
    if (!product || !variant || variant.stock <= 0) return;
    void addItem({ variantId: variant.id, quantity }, `${product.name} · ${variant.name}`);
  };

  const buyNow = () => {
    if (!product || !variant || variant.stock <= 0) return;
    // Món mua ngay nằm trên URL: F5 hoặc đăng nhập xong quay lại vẫn còn
    const paymentPath = routes.payment({ variantId: variant.id, quantity });
    if (requireLogin(paymentPath)) router.push(paymentPath);
  };

  return {
    product,
    variant,
    quantity,
    maxQuantity,
    isLoading,
    isError,
    errorMessage: isError ? getErrorMessage(error, "Không tải được sản phẩm") : null,
    isNotFound:
      isError &&
      typeof error === "object" &&
      error !== null &&
      "status" in error &&
      error.status === 404,
    retry: refetch,
    isOptionAvailable,
    selectOption,
    changeQuantity,
    addToCart,
    isAdding,
    buyNow,
  };
}
