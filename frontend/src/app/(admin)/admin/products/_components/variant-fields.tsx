"use client";

import { PlusIcon, Trash2Icon } from "lucide-react";
import { Panel } from "@/components/admin/panel";
import { CheckboxField } from "@/components/form/checkbox-field";
import { FormField } from "@/components/form/form-field";
import { NumberField } from "@/components/form/number-field";
import { Button } from "@/components/ui/button";
import type { ProductFormState } from "../_hooks/use-product-form";

/** Mỗi phiên bản có SKU, giá và tồn kho riêng */
export function VariantFields({ state }: { state: ProductFormState }) {
  // React Hook Form sửa lỗi ngay trong object cũ, React Compiler ghi nhớ sẽ làm chữ báo lỗi bị cũ
  "use no memo";
  const { form, variants, addVariant, removeVariant, canEdit, canEditStock } = state;
  const { register, control, formState } = form;

  return (
    <Panel
      title={`Phiên bản và giá (${variants.length})`}
      description="Sản phẩm không có nhiều lựa chọn thì chỉ cần 1 phiên bản"
      actions={
        canEdit && (
          <Button
            type="button"
            variant="outline"
            className="text-primary h-11 px-3"
            onClick={addVariant}
          >
            <PlusIcon aria-hidden />
            Thêm phiên bản
          </Button>
        )
      }
    >
      <ul className="flex flex-col gap-4">
        {variants.map((variant, index) => {
          const errors = formState.errors.variants?.[index];
          return (
            <li key={variant.id}>
              <fieldset className="border-outline-variant bg-surface-low grid gap-4 rounded-lg border p-4 sm:grid-cols-6">
                <legend className="sr-only">Phiên bản {index + 1}</legend>
                <div className="sm:col-span-3">
                  <FormField
                    label="Tên phiên bản *"
                    placeholder="VD: 256GB - Đen"
                    autoComplete="off"
                    disabled={!canEdit}
                    error={errors?.name?.message}
                    {...register(`variants.${index}.name`)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <FormField
                    label="SKU *"
                    placeholder="VD: IP16-256-BLK"
                    autoComplete="off"
                    className="font-mono uppercase placeholder:normal-case"
                    disabled={!canEdit}
                    error={errors?.sku?.message}
                    {...register(`variants.${index}.sku`)}
                  />
                </div>
                <div className="sm:col-span-3">
                  <NumberField
                    control={control}
                    name={`variants.${index}.price`}
                    label="Giá gốc *"
                    suffix="₫"
                    disabled={!canEdit}
                  />
                </div>
                <div className="sm:col-span-3">
                  <NumberField
                    control={control}
                    name={`variants.${index}.salePrice`}
                    label="Giá khuyến mãi"
                    suffix="₫"
                    placeholder="Không giảm"
                    disabled={!canEdit}
                  />
                </div>
                {variant.inventories && variant.inventories.length > 0 ? (
                  <div className="border-outline-variant/60 bg-surface-lowest grid gap-3 rounded-md border p-3 sm:col-span-6 sm:grid-cols-2">
                    <p className="typo-label-md text-on-surface-variant sm:col-span-2">
                      Tồn kho theo từng chi nhánh (Khả dụng hệ thống: {variant.stock ?? 0})
                    </p>
                    {variant.inventories.map((inv, sIdx) => (
                      <NumberField
                        key={inv.storeId}
                        control={control}
                        name={`variants.${index}.inventories.${sIdx}.stock`}
                        label={`${inv.storeName} *`}
                        disabled={!canEditStock(inv.storeId)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="sm:col-span-2">
                    <NumberField
                      control={control}
                      name={`variants.${index}.stock`}
                      label="Tồn kho *"
                      disabled={!state.canAdjustStock}
                    />
                  </div>
                )}
                <div className="flex min-h-11 items-center justify-between gap-3 sm:col-span-6">
                  <CheckboxField
                    control={control}
                    name={`variants.${index}.isActive`}
                    label="Đang bán phiên bản này"
                    disabled={!canEdit}
                  />
                  {canEdit && !variant.variantId && variants.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-destructive hover:text-destructive h-11 px-3"
                      aria-label={`Bỏ phiên bản ${index + 1}`}
                      onClick={() => removeVariant(index)}
                    >
                      <Trash2Icon aria-hidden />
                      Bỏ
                    </Button>
                  )}
                </div>
              </fieldset>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
