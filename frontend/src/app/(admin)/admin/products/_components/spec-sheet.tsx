"use client";

import {
  ArrowDownIcon,
  ArrowUpIcon,
  ChevronRightIcon,
  ListIcon,
  ListPlusIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  ADD_SPEC_ID,
  specButtonId,
  useProductSpecs,
  type ProductFormApi,
} from "../_hooks/use-product-specs";

const LABELS_ID = "spec-labels";
const ROW = "grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:gap-3";

type SpecSheetProps = {
  form: ProductFormApi;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

/**
 * Nút mở + ngăn kéo bảng thông số: mỗi dòng gồm tên và nội dung, thứ tự giống trên trang bán hàng.
 * Chỉ phần ngăn kéo bị gỡ khi đóng; dữ liệu nằm trong form sản phẩm, lưu cùng nút "Lưu thay đổi"
 */
export function SpecSheet({ form, isOpen, onOpenChange }: SpecSheetProps) {
  // React Hook Form sửa lỗi ngay trong object cũ, React Compiler ghi nhớ sẽ làm chữ báo lỗi bị cũ
  "use no memo";
  const state = useProductSpecs(form);
  const { specs, errors } = state;
  const { register } = form;

  const hasError = Boolean(errors);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetTrigger
        type="button"
        className={cn(
          "bg-surface-lowest hover:bg-surface-low focus-visible:ring-ring/50 flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-left transition-colors outline-none focus-visible:ring-3",
          hasError ? "border-destructive" : "border-outline-variant",
        )}
      >
        <ListIcon className="text-primary size-5 shrink-0" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="typo-title-sm text-on-surface">Thông số kỹ thuật</span>
          <span
            className={cn("text-xs", hasError ? "text-destructive" : "text-on-surface-variant")}
          >
            {hasError
              ? "Có dòng chưa hợp lệ, bấm để sửa"
              : specs.length
                ? `${specs.length} dòng`
                : "Chưa có thông số"}
          </span>
        </span>
        <ChevronRightIcon className="text-on-surface-variant size-5 shrink-0" aria-hidden />
      </SheetTrigger>

      {/* Phải kèm data-[side=right] mới đè được độ rộng mặc định của Sheet */}
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-2xl">
        <SheetHeader className="border-outline-variant gap-3 border-b">
          <SheetTitle className="typo-title-lg">Thông số kỹ thuật ({specs.length})</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-4">
          <datalist id={LABELS_ID}>
            {state.labels.map(({ label }) => (
              <option key={label} value={label} />
            ))}
          </datalist>

          {specs.length === 0 ? (
            <p className="bg-surface-low text-on-surface-variant rounded-lg px-4 py-6 text-center text-sm">
              {state.hasCategory
                ? "Chưa có thông số nào. Thêm sẵn các mục theo danh mục, hoặc thêm từng dòng"
                : "Chọn danh mục để lấy sẵn các mục thường dùng, hoặc thêm từng dòng"}
            </p>
          ) : (
            <>
              <div
                aria-hidden
                className={`${ROW} typo-label-md text-on-surface hidden pb-2 sm:grid`}
              >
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
                    <li
                      key={spec.id}
                      className={`${ROW} border-outline-variant border-b pb-4 sm:border-0 sm:pb-0`}
                    >
                      <div className="flex min-w-0 flex-col gap-1">
                        <Input
                          list={LABELS_ID}
                          autoComplete="off"
                          placeholder="VD: Dung lượng pin"
                          aria-label={`Tên thông số ${position}`}
                          aria-invalid={Boolean(rowErrors?.label)}
                          aria-describedby={rowErrors?.label && labelErrorId}
                          className="bg-surface-lowest h-11"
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
                          className="bg-surface-lowest max-h-60 min-h-11 py-2.5"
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
                          className="text-destructive hover:text-destructive size-11"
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
        </div>

        <SheetFooter className="border-outline-variant flex-row border-t">
          <Button
            type="button"
            variant="outline"
            className="text-primary h-11 self-start px-3"
            disabled={!state.hasCategory || state.isLoadingLabels || state.isFull}
            onClick={state.addCommon}
          >
            <ListPlusIcon aria-hidden />
            Thêm mục theo danh mục
          </Button>
          <Button
            type="button"
            variant="outline"
            id={ADD_SPEC_ID}
            className="text-primary h-11 flex-1"
            disabled={state.isFull}
            onClick={state.addSpec}
          >
            <PlusIcon aria-hidden />
            Thêm dòng
          </Button>
          <Button type="button" className="h-11 flex-1" onClick={() => onOpenChange(false)}>
            Xong
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
