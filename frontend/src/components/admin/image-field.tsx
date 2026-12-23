"use client";

import { ImageIcon, ImagePlusIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { useSingleImageUpload } from "@/hooks/use-single-image-upload";
import type { AdminUploadFolder } from "@/services/admin-product.service";
import { IMAGE_RULE_TEXT, IMAGE_TYPES } from "@/utils/image-file";

type ImageFieldProps = {
  label: string;
  folder: AdminUploadFolder;
  value: string | null;
  onChange: (url: string | null) => void;
};

/** 1 ảnh (logo, ảnh danh mục): xem trước, đổi ảnh, gỡ ảnh */
export function ImageField({ label, folder, value, onChange }: ImageFieldProps) {
  const { isUploading, selectFile } = useSingleImageUpload(folder, onChange);
  const hintId = useId();

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 typo-label-lg text-on-surface">{label}</legend>
      <div className="flex items-center gap-4">
        <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-outline-variant bg-surface-low">
          {isUploading ? (
            <Loader2Icon className="size-6 animate-spin text-on-surface-variant" aria-hidden />
          ) : value ? (
            <Image src={value} alt={label} fill sizes="80px" className="object-contain p-1.5" />
          ) : (
            <ImageIcon className="size-6 text-on-surface-variant" aria-hidden />
          )}
        </span>
        <div className="flex min-w-0 flex-col gap-1.5">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-outline-variant bg-surface-lowest px-3 typo-label-lg text-primary transition-colors focus-within:ring-3 focus-within:ring-ring/50 hover:bg-surface-low has-disabled:cursor-not-allowed has-disabled:opacity-50">
              <input
                type="file"
                accept={IMAGE_TYPES}
                disabled={isUploading}
                aria-describedby={hintId}
                onChange={selectFile}
                className="sr-only"
              />
              <ImagePlusIcon className="size-4" aria-hidden />
              {value ? "Đổi ảnh" : "Chọn ảnh"}
            </label>
            {value && (
              <Button
                type="button"
                variant="ghost"
                className="h-11 px-3 hover:text-destructive"
                disabled={isUploading}
                onClick={() => onChange(null)}
              >
                <Trash2Icon aria-hidden />
                Gỡ ảnh
              </Button>
            )}
          </div>
          <span id={hintId} className="text-xs text-on-surface-variant">
            {IMAGE_RULE_TEXT}
          </span>
        </div>
      </div>
      <p className="sr-only" role="status">
        {isUploading && "Đang tải ảnh lên"}
      </p>
    </fieldset>
  );
}
