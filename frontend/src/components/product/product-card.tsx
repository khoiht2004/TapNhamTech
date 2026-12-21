"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingCartIcon, StarIcon } from "lucide-react";
import { PriceTag } from "@/components/common/price-tag";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { routes } from "@/config/routes";
import { useAddToCart } from "@/hooks/use-add-to-cart";
import { cn } from "@/lib/utils";
import { FlashSaleProgress } from "./flash-sale-progress";
import type { ProductCard as Product } from "@/types";

type ProductCardProps = {
  product: Product;
  /** "solid": nút xanh đặc (Flash Sale) · "soft": nút viền nhạt (lưới sản phẩm) */
  buttonStyle?: "solid" | "soft";
  priority?: boolean;
};

export function ProductCard({ product, buttonStyle = "soft", priority = false }: ProductCardProps) {
  const { addToCart, isAdding } = useAddToCart();
  const href = routes.product(product.slug);

  return (
    <article className="group flex h-full flex-col justify-between gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4 transition-colors duration-150 hover:border-primary">
      <Link href={href} className="flex flex-col gap-2">
        <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-sm border border-outline-variant bg-surface-lowest p-2">
          {product.thumbnailUrl && (
            <Image
              src={product.thumbnailUrl}
              alt={product.name}
              fill
              priority={priority}
              sizes="(min-width: 1600px) 330px, (min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
              className="object-contain p-2 transition-transform duration-200 ease-surface group-hover:scale-105"
            />
          )}
          {product.discountPercent > 0 && (
            <Badge className="absolute top-2 left-2 rounded-sm bg-sale text-on-sale tabular-nums">
              -{product.discountPercent}%
            </Badge>
          )}
          {!product.inStock && (
            <Badge variant="secondary" className="absolute top-2 right-2 rounded-sm">
              Tạm hết hàng
            </Badge>
          )}
        </div>

        <header className="flex flex-col gap-1">
          <h3 className="line-clamp-2 min-h-10 typo-title-sm text-on-surface">{product.name}</h3>
          <p className="line-clamp-1 min-h-4 text-xs text-on-surface-variant">
            {product.highlights.join(" · ")}
          </p>
        </header>

        <PriceTag price={product.price} salePrice={product.salePrice} />
        {product.flashSale && <FlashSaleProgress progress={product.flashSale} />}

        {product.rating.count > 0 && (
          <p className="flex items-center gap-1 text-xs text-on-surface-variant">
            <StarIcon className="size-3.5 fill-sale text-sale" aria-hidden />
            <span className="tabular-nums">{product.rating.average}</span>
            <span>({product.rating.count} đánh giá)</span>
          </p>
        )}
      </Link>

      <Button
        type="button"
        disabled={!product.inStock || isAdding}
        onClick={() => addToCart({ productId: product.id }, product.name)}
        className={cn(
          "h-10 w-full",
          buttonStyle === "soft" &&
            "border-outline-variant bg-surface-low text-primary hover:bg-primary hover:text-on-primary",
        )}
      >
        <ShoppingCartIcon className="max-sm:hidden" aria-hidden />
        {product.inStock ? "Thêm vào giỏ" : "Hết hàng"}
      </Button>
    </article>
  );
}
