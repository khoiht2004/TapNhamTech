import { ImageOffIcon } from "lucide-react";
import Image from "next/image";

/** Ảnh nhỏ cạnh tên sản phẩm (bảng admin, gợi ý tìm kiếm) nên alt để trống */
export function ProductThumb({ url }: { url: string | null }) {
  return (
    <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-outline-variant bg-surface-lowest">
      {url ? (
        <Image src={url} alt="" width={44} height={44} className="size-full object-contain" />
      ) : (
        <ImageOffIcon className="size-5 text-on-surface-variant" aria-hidden />
      )}
    </span>
  );
}
