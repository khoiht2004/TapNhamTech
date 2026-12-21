"use client";

import { ArrowDownIcon, ArrowUpIcon, ListPlusIcon, PlusIcon, Trash2Icon } from "lucide-react";
import { Panel } from "@/components/admin/panel";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ADD_SPEC_ID, specButtonId, useProductSpecs, type ProductFormApi } from "../_hooks/use-product-specs";

const LABELS_ID = "spec-labels";
const ROW = "grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:gap-3";

/** Bảng thông số: mỗi dòng gồm tên và nội dung, thứ tự giống trên trang bán hàng */
export function SpecFields({ form }: { form: ProductFormApi }) {
  // React Hook Form sửa lỗi ngay trong object cũ, React Compiler ghi nhớ sẽ làm chữ báo lỗi bị cũ
  "use no memo";
  const state = useProductSpecs(form);
  const { specs, errors } = state;
  const { register } = form;

  return (
    <Panel
      title={`Thông số kỹ thuật (${specs.length})`}
      description="Trang bán hàng hiện sẵn 10 dòng đầu. Dòng chưa có nội dung sẽ không được lưu"
      actions={
        <Button
          type="button"
          variant="outline"
          className="h-11 px-3 text-primary"
          disabled={!state.hasCategory || state.isLoadingLabels || state.isFull}
          onClick={state.addCommon}
        >
          <ListPlusIcon aria-hidden />
          Thêm mục theo danh mục
        </Button>
      }
    >
      <datalist id={LABELS_ID}>
        {state.labels.map(({ label }) => (
          <option key={label} value={label} />
        ))}
      </datalist>

      {specs.length === 0 ? (
        <p className="rounded-lg bg-surface-low px-4 py-6 text-center text-sm text-on-surface-variant">
          {state.hasCategory
            ? "Chưa có thông số nào. Thêm sẵn các mục theo danh mục, hoặc thêm từng dòng"
            : "Chọn danh mục để lấy sẵn các mục thường dùng, hoặc thêm từng dòng"}
        </p>
      ) : (
        <>
          <div aria-hidden className={`${ROW} typo-label-md hidden pb-2 text-on-surface sm:grid`}>
            <span>Tên thông số</span>
            <span>Nội dung</span>
            <span className="w-33" />
          </div>
          <ul className="flex flex-col gap-4 sm:gap-2">
            {specs.map((spec, index) => {
              const rowErrors = errors?.[index];
              const position = index + 1;
              const labelErrorId = `spec-${index}-label-error`;
              const valueErrorId = `spec-${index}-value-error`;
              return (
                <li key={spec.id} className={`${ROW} border-b border-outline-variant pb-4 sm:border-0 sm:pb-0`}>
                  <div className="flex min-w-0 flex-col gap-1">
                    <Input
                      list={LABELS_ID}
                      autoComplete="off"
                      placeholder="VD: Dung lượng pin"
                      aria-label={`Tên thông số ${position}`}
                      aria-invalid={Boolean(rowErrors?.label)}
                      aria-describedby={rowErrors?.label && labelErrorId}
                      className="h-11 bg-surface-lowest"
                      {...register(`specs.${index}.label`)}
                    />
                    <FieldError id={labelErrorId} errors={[rowErrors?.label]} />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <Textarea
                      rows={1}
                      placeholder="Nhập nội dung"
                      aria-label={`Nội dung thông số ${position}`}
                      aria-invalid={Boolean(rowErrors?.value)}
                      aria-describedby={rowErrors?.value && valueErrorId}
                      className="max-h-60 min-h-11 bg-surface-lowest py-2.5"
                      {...register(`specs.${index}.value`)}
                    />
                    <FieldError id={valueErrorId} errors={[rowErrors?.value]} />
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      variant="ghost"
                      id={specButtonId(index, "up")}
                      className="size-11"
                      aria-label={`Chuyển thông số ${position} lên`}
                      disabled={index === 0}
                      onClick={() => state.moveUp(index)}
                    >
                      <ArrowUpIcon aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      id={specButtonId(index, "down")}
                      className="size-11"
                      aria-label={`Chuyển thông số ${position} xuống`}
                      disabled={index === specs.length - 1}
                      onClick={() => state.moveDown(index)}
                    >
                      <ArrowDownIcon aria-hidden />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      id={specButtonId(index, "remove")}
                      className="size-11 text-destructive hover:text-destructive"
                      aria-label={`Xóa thông số ${position}`}
                      onClick={() => state.removeSpec(index)}
                    >
                      <Trash2Icon aria-hidden />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <FieldError errors={[errors?.root]} />
      <Button
        type="button"
        variant="outline"
        id={ADD_SPEC_ID}
        className="mt-4 h-11 w-full text-primary"
        disabled={state.isFull}
        onClick={state.addSpec}
      >
        <PlusIcon aria-hidden />
        Thêm dòng
      </Button>
    </Panel>
  );
}
