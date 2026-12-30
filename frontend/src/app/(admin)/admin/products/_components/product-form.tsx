"use client";

import Link from "next/link";
import { ExternalLinkIcon } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { Panel } from "@/components/admin/panel";
import { FormField } from "@/components/form/form-field";
import { SelectField } from "@/components/form/select-field";
import { SubmitButton } from "@/components/form/submit-button";
import { TextareaField } from "@/components/form/textarea-field";
import { Button } from "@/components/ui/button";
import { PRODUCT_STATUS } from "@/config/admin-status";
import { routes } from "@/config/routes";
import type { AdminProductDetail } from "@/types";
import { useProductForm } from "../_hooks/use-product-form";
import { StockHistoryPanel } from "./stock-history-panel";
import { ImageUploader } from "./image-uploader";
import { SpecSheet } from "./spec-sheet";
import { VariantFields } from "./variant-fields";

const STATUS_OPTIONS = Object.entries(PRODUCT_STATUS).map(([code, { label }]) => ({
  code,
  name: label,
}));
const FORM_ID = "product-form";

/** product = null → thêm mới */
export function ProductForm({ product }: { product: AdminProductDetail | null }) {
  const state = useProductForm(product);
  const { register, control, formState } = state.form;
  const { errors } = formState;

  return (
    <AdminPage
      title={product ? "Sửa sản phẩm" : "Thêm sản phẩm"}
      parent={{ label: "Sản phẩm & Danh mục", href: routes.adminProducts }}
      actions={
        <>
          {product?.status === "ACTIVE" && (
            <Button variant="outline" className="h-11 px-4" asChild>
              <Link href={routes.product(product.slug)} target="_blank">
                <ExternalLinkIcon aria-hidden />
                Xem trên trang bán hàng
                <span className="sr-only">(mở tab mới)</span>
              </Link>
            </Button>
          )}
          {(state.canEdit || state.canAdjustStock) && (
            <SubmitButton form={FORM_ID} isLoading={state.isSaving} className="w-auto px-5">
              {!product ? "Thêm sản phẩm" : state.canEdit ? "Lưu thay đổi" : "Lưu tồn kho"}
            </SubmitButton>
          )}
        </>
      }
    >
      <form
        id={FORM_ID}
        onSubmit={state.onSubmit}
        noValidate
        className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_380px]"
      >
        <div className="flex min-w-0 flex-col gap-6">
          {!state.canEdit && (
            <p className="border-outline-variant bg-surface-container text-on-surface-variant rounded-lg border p-3 text-sm">
              {state.canAdjustStock
                ? "Bạn chỉ có quyền sửa tồn kho: các ô khác chỉ xem được."
                : "Bạn chỉ có quyền xem sản phẩm."}
            </p>
          )}
          <Panel title="Thông tin sản phẩm">
            <fieldset disabled={!state.canEdit} className="flex min-w-0 flex-col gap-4">
              <FormField
                label="Tên sản phẩm *"
                autoComplete="off"
                error={errors.name?.message}
                {...register("name")}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <SelectField
                  control={control}
                  name="categoryId"
                  label="Danh mục *"
                  placeholder="Chọn danh mục"
                  options={state.categoryOptions}
                />
                <SelectField
                  control={control}
                  name="brandId"
                  label="Thương hiệu"
                  placeholder="Chọn thương hiệu"
                  options={state.brandOptions}
                />
              </div>
              <TextareaField
                label="Mô tả ngắn"
                rows={2}
                error={errors.shortDescription?.message}
                {...register("shortDescription")}
              />
              <TextareaField
                label="Mô tả chi tiết (chữ thường hoặc HTML)"
                rows={10}
                className="bg-surface-lowest max-h-96"
                error={errors.description?.message}
                {...register("description")}
              />
              <SpecSheet
                form={state.form}
                isOpen={state.isSpecsOpen}
                onOpenChange={state.setSpecsOpen}
              />
            </fieldset>
          </Panel>
          <VariantFields state={state} />
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Panel title="Trạng thái">
            <fieldset disabled={!state.canEdit} className="min-w-0">
              <SelectField
                control={control}
                name="status"
                label="Hiển thị trên trang bán hàng"
                placeholder="Chọn trạng thái"
                options={STATUS_OPTIONS}
              />
            </fieldset>
          </Panel>
          <Panel title="Hình ảnh">
            <fieldset disabled={!state.canEdit} className="min-w-0">
              <ImageUploader control={control} />
            </fieldset>
          </Panel>
          {product && state.canAdjustStock && (
            <Panel
              title="Lý do điều chỉnh kho"
              description="Ghi vào lịch sử kho nếu lần lưu này có đổi số tồn kho"
            >
              <FormField
                label="Lý do (không bắt buộc)"
                placeholder="VD: Nhập thêm hàng từ nhà phân phối, kiểm kê lệch số..."
                autoComplete="off"
                error={errors.stockNote?.message}
                {...register("stockNote")}
              />
            </Panel>
          )}
        </div>
      </form>
      {product && <StockHistoryPanel productId={product.id} variants={product.variants} />}
    </AdminPage>
  );
}
