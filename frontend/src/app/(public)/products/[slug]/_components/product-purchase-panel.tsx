import Link from "next/link";
import { ShoppingCartIcon, StarIcon, ZapIcon } from "lucide-react";
import { QuantityStepper } from "@/components/common/quantity-stepper";
import { FlashSaleProgress } from "@/components/product/flash-sale-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { cn } from "@/lib/utils";
import type { ProductDetail, ProductVariant } from "@/types";
import { formatPrice } from "@/utils/format";

type ProductPurchasePanelProps = {
  product: ProductDetail;
  variant: ProductVariant;
  quantity: number;
  maxQuantity: number;
  isOptionAvailable: (code: string, slug: string) => boolean;
  onSelectOption: (code: string, slug: string) => void;
  onQuantityChange: (value: number) => void;
  isAdding: boolean;
  onAddToCart: () => void;
  onBuyNow: () => void;
};

export function ProductPurchasePanel({
  product,
  variant,
  quantity,
  maxQuantity,
  isOptionAvailable,
  onSelectOption,
  onQuantityChange,
  isAdding,
  onAddToCart,
  onBuyNow,
}: ProductPurchasePanelProps) {
  const inStock = variant.stock > 0;
  const finalPrice = variant.salePrice ?? variant.price;
  const saving = variant.salePrice !== null ? variant.price - variant.salePrice : 0;
  const discount = saving > 0 ? Math.round((saving / variant.price) * 100) : 0;
  const leafCategory = product.categoryPath.at(-1);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          className={cn(
            "rounded-sm",
            inStock ? "bg-success-container text-success" : "bg-surface-container text-on-surface-variant",
          )}
        >
          {!inStock ? "Tạm hết hàng" : variant.stock < 10 ? `Chỉ còn ${variant.stock} sản phẩm` : "Còn hàng"}
        </Badge>
        {discount > 0 && <Badge className="rounded-sm bg-sale text-on-sale tabular-nums">Giảm {discount}%</Badge>}
        <span className="font-mono text-xs text-on-surface-variant">SKU: {variant.sku}</span>
      </div>

      <div className="flex flex-col gap-2">
        <h1 className="typo-headline-md text-balance text-on-surface">{product.name}</h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-on-surface-variant">
          {product.rating.count > 0 ? (
            <a href="#danh-gia" className="inline-flex items-center gap-1 hover:text-primary">
              <StarIcon className="size-4 fill-sale text-sale" aria-hidden />
              <span className="font-semibold text-on-surface tabular-nums">{product.rating.average}</span>
              <span>({product.rating.count} đánh giá)</span>
            </a>
          ) : (
            <span>Chưa có đánh giá</span>
          )}
          {product.soldCount > 0 && (
            <>
              <span aria-hidden>·</span>
              <span className="tabular-nums">Đã bán {product.soldCount}</span>
            </>
          )}
          {product.brand && (
            <>
              <span aria-hidden>·</span>
              <span>
                Thương hiệu{" "}
                {leafCategory ? (
                  <Link
                    href={`${routes.category(leafCategory.slug)}?brand=${product.brand.slug}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {product.brand.name}
                  </Link>
                ) : (
                  <span className="font-medium text-on-surface">{product.brand.name}</span>
                )}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-lg bg-surface-low p-4">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <span className="typo-headline-lg text-primary tabular-nums">{formatPrice(finalPrice)}</span>
          {saving > 0 && (
            <span className="text-on-surface-variant tabular-nums line-through">{formatPrice(variant.price)}</span>
          )}
          {saving > 0 && (
            <span className="typo-label-md ml-auto text-tnt-secondary tabular-nums">Tiết kiệm {formatPrice(saving)}</span>
          )}
        </div>
        {variant.flashSale && <FlashSaleProgress progress={variant.flashSale} />}
      </div>

      {product.options.map((option) => (
        <fieldset key={option.code} className="flex flex-col gap-2">
          <legend className="mb-2 typo-label-lg text-on-surface">
            {option.name}:{" "}
            <span className="font-normal text-on-surface-variant">
              {option.values.find((v) => v.slug === variant.options[option.code])?.value}
            </span>
          </legend>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const selected = variant.options[option.code] === value.slug;
              const available = isOptionAvailable(option.code, value.slug);
              return (
                <button
                  key={value.slug}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectOption(option.code, value.slug)}
                  className={cn(
                    "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border px-4 typo-label-lg transition active:scale-[0.98]",
                    selected
                      ? "border-primary bg-primary/5 text-primary ring-1 ring-primary"
                      : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary",
                    // Không ghép được với lựa chọn hiện tại: vẫn bấm được (sẽ đổi sang phiên bản gần nhất)
                    !available && !selected && "border-dashed text-on-surface-variant",
                  )}
                >
                  {option.displayType === "COLOR" && value.colorHex && (
                    <span
                      className="size-4 rounded-full border border-outline-variant"
                      style={{ backgroundColor: value.colorHex }}
                      aria-hidden
                    />
                  )}
                  {value.value}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}

      <div className="flex items-center gap-3">
        <span className="typo-label-lg text-on-surface">Số lượng</span>
        <QuantityStepper value={quantity} max={maxQuantity} onChange={onQuantityChange} />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          type="button"
          disabled={!inStock}
          onClick={onBuyNow}
          className="h-12 sm:flex-2 typo-title-sm transition active:scale-[0.98]"
        >
          <ZapIcon aria-hidden />
          Mua ngay
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!inStock || isAdding}
          onClick={onAddToCart}
          className="h-12 sm:flex-1 border-primary text-primary transition hover:bg-primary/5 hover:text-primary active:scale-[0.98]"
        >
          <ShoppingCartIcon aria-hidden />
          Thêm vào giỏ
        </Button>
      </div>

      {product.shortDescription && (
        <p className="rounded-lg border border-outline-variant bg-surface-lowest p-4 text-sm text-pretty text-on-surface-variant">
          {product.shortDescription}
        </p>
      )}
    </div>
  );
}
