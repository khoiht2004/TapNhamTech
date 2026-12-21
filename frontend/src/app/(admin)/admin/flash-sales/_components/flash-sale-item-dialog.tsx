"use client";

import { FormDialog } from "@/components/admin/form-dialog";
import { ProductThumb } from "@/components/admin/product-thumb";
import { SearchInput } from "@/components/common/search-input";
import { NumberField } from "@/components/form/number-field";
import { Button } from "@/components/ui/button";
import type { FlashSaleItem, VariantOption } from "@/types";
import { formatPrice } from "@/utils/format";
import { useFlashSaleItemForm } from "../_hooks/use-flash-sale-item-form";

type FlashSaleItemDialogProps = {
  saleId: string;
  /** null = thêm sản phẩm */
  item: FlashSaleItem | null;
  onClose: () => void;
};

export function FlashSaleItemDialog({ saleId, item, onClose }: FlashSaleItemDialogProps) {
  const state = useFlashSaleItemForm(saleId, item, onClose);
  const { control, formState } = state.form;
  const product = item ?? state.picked;

  return (
    <FormDialog
      title={item ? "Sửa giá và số suất" : "Thêm sản phẩm vào đợt sale"}
      submitLabel={item ? "Lưu thay đổi" : "Thêm vào đợt sale"}
      isSaving={state.isSaving}
      onSubmit={state.onSubmit}
      onClose={onClose}
    >
      {product ? (
        <div className="flex items-center gap-3 rounded-lg bg-surface-low p-3">
          <ProductThumb url={product.thumbnailUrl} />
          <div className="flex min-w-0 flex-1 flex-col text-xs text-on-surface-variant">
            <span className="line-clamp-2 typo-title-sm text-on-surface">{product.productName}</span>
            <span>{"variantName" in product ? product.variantName : product.name}</span>
            <span className="tabular-nums">
              Đang bán {formatPrice(product.sellingPrice)} · Kho còn {product.stock}
            </span>
          </div>
          {!item && (
            <Button type="button" variant="outline" className="h-11 px-3" onClick={state.unpick}>
              Đổi
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <SearchInput
            label="Tìm sản phẩm"
            placeholder="Gõ tên sản phẩm hoặc SKU"
            value={state.keyword}
            onChange={state.setKeyword}
          />
          {formState.errors.variantId && (
            <p role="alert" className="text-sm text-destructive">
              {formState.errors.variantId.message}
            </p>
          )}
          <VariantResults results={state.results} isSearching={state.isSearching} onPick={state.pick} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <NumberField control={control} name="salePrice" label="Giá flash sale *" suffix="₫" />
        <NumberField
          control={control}
          name="quantity"
          label="Số suất *"
          hint={item ? `Đã bán ${item.soldCount} suất` : "Bán hết suất thì giá về bình thường"}
        />
      </div>
    </FormDialog>
  );
}

type VariantResultsProps = {
  results?: VariantOption[];
  isSearching: boolean;
  onPick: (variant: VariantOption) => void;
};

function VariantResults({ results, isSearching, onPick }: VariantResultsProps) {
  return (
    <>
      <p role="status" className="text-xs text-on-surface-variant">
        {isSearching
          ? "Đang tìm..."
          : results
            ? results.length === 0
              ? "Không tìm thấy sản phẩm đang bán phù hợp"
              : `${results.length} kết quả, bấm để chọn`
            : "Gõ ít nhất 2 ký tự để tìm"}
      </p>
      {results && results.length > 0 && (
        <ul className="flex max-h-64 flex-col overflow-y-auto rounded-lg border border-outline-variant p-1">
          {results.map((variant) => (
            <li key={variant.id}>
              <button
                type="button"
                onClick={() => onPick(variant)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-sm p-2 text-left outline-none hover:bg-surface-low focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <ProductThumb url={variant.thumbnailUrl} />
                <span className="flex min-w-0 flex-col text-xs text-on-surface-variant">
                  <span className="truncate typo-title-sm text-on-surface">{variant.productName}</span>
                  <span className="truncate">
                    {variant.name} · <span className="font-mono">{variant.sku}</span>
                  </span>
                  <span className="tabular-nums">
                    {formatPrice(variant.sellingPrice)} · Kho còn {variant.stock}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
