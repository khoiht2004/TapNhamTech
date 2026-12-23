"use client";

import { ImagePlusIcon, Loader2Icon, StarIcon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import type { Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { ProductFormInput, ProductFormOutput } from "@/validations/admin.schema";
import { IMAGE_RULE_TEXT, IMAGE_TYPES } from "@/utils/image-file";
import { useProductImages } from "../_hooks/use-product-images";

/** Ảnh đầu tiên là ảnh đại diện */
export function ImageUploader({ control }: { control: Control<ProductFormInput, unknown, ProductFormOutput> }) {
  const { images, uploading, selectFiles, remove, makeCover } = useProductImages(control);

  return (
    <div className="flex flex-col gap-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((image, index) => (
          <li
            key={image.id}
            className="flex flex-col overflow-hidden rounded-lg border border-outline-variant bg-surface-lowest"
          >
            <span className="relative block aspect-square">
              <Image
                src={image.url}
                alt={`Ảnh sản phẩm ${index + 1}`}
                fill
                sizes="160px"
                className="object-contain p-2"
              />
              {index === 0 && (
                <span className="absolute top-1.5 left-1.5 rounded-sm bg-primary px-1.5 py-0.5 typo-label-md text-on-primary">
                  Ảnh đại diện
                </span>
              )}
            </span>
            <span className="flex justify-end border-t border-outline-variant bg-surface-low">
              {index > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  className="size-11"
                  aria-label={`Đặt ảnh ${index + 1} làm ảnh đại diện`}
                  title="Đặt làm ảnh đại diện"
                  onClick={() => makeCover(index)}
                >
                  <StarIcon aria-hidden />
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                className="size-11 hover:text-destructive"
                aria-label={`Bỏ ảnh ${index + 1}`}
                title="Bỏ ảnh"
                onClick={() => remove(index)}
              >
                <Trash2Icon aria-hidden />
              </Button>
            </span>
          </li>
        ))}
        {Array.from({ length: uploading }, (_, i) => (
          <li key={i} className="flex aspect-square items-center justify-center rounded-lg bg-surface-low">
            <Loader2Icon className="size-6 animate-spin text-on-surface-variant" aria-hidden />
          </li>
        ))}
      </ul>

      <label className="flex min-h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-outline bg-surface-low p-4 text-center transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:border-primary">
        <input
          type="file"
          multiple
          accept={IMAGE_TYPES}
          disabled={uploading > 0}
          onChange={selectFiles}
          className="sr-only"
        />
        <ImagePlusIcon className="size-6 text-primary" aria-hidden />
        <span className="typo-label-lg text-primary">Chọn ảnh từ máy</span>
        <span className="text-xs text-on-surface-variant">{IMAGE_RULE_TEXT} mỗi ảnh</span>
      </label>
      <p className="sr-only" role="status">
        {uploading > 0 && `Đang tải lên ${uploading} ảnh`}
      </p>
    </div>
  );
}
