"use client";

import { EllipsisVerticalIcon, EyeIcon, EyeOffIcon, PencilIcon, PlusIcon } from "lucide-react";
import Image from "next/image";
import { Panel } from "@/components/admin/panel";
import { SearchInput } from "@/components/common/search-input";
import { useCan } from "@/hooks/use-can";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useBrands } from "../_hooks/use-brands";
import { BrandFormDialog } from "./brand-form-dialog";

/** Thương hiệu: thêm, sửa tên và logo, ẩn/hiện. Không lọc bảng sản phẩm */
export function BrandPanel() {
  const state = useBrands();
  const { brands, visible } = state;
  const canManage = useCan().can("category.manage");

  return (
    <Panel
      title="Thương hiệu"
      description={brands && `${brands.length} thương hiệu`}
      flush
      actions={
        canManage && (
          <Button variant="outline" className="text-primary h-11 px-3" onClick={state.openCreate}>
            <PlusIcon aria-hidden />
            Thêm
            <span className="sr-only">thương hiệu</span>
          </Button>
        )
      }
    >
      {state.isError && (
        <div
          role="alert"
          className="text-on-surface-variant flex flex-col items-center gap-3 py-6 text-sm"
        >
          Không tải được thương hiệu
          <Button variant="outline" className="h-11 px-5" onClick={state.retry}>
            Thử lại
          </Button>
        </div>
      )}
      {!brands && !state.isError && <Skeleton className="m-4 h-48" />}
      {brands && (
        <>
          <SearchInput
            label="Tìm thương hiệu"
            placeholder="Tìm thương hiệu"
            value={state.keyword}
            onChange={state.setKeyword}
            className="px-4 py-3 [&>svg]:left-7"
          />
          <ul className="border-outline-variant flex max-h-96 flex-col gap-0.5 overflow-y-auto border-t p-2">
            {visible.map((brand) => (
              <li
                key={brand.id}
                className="hover:bg-surface-low flex items-center gap-2.5 rounded-lg pl-2"
              >
                <span className="border-outline-variant bg-surface-lowest relative flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border">
                  {brand.logoUrl ? (
                    <Image
                      src={brand.logoUrl}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-contain p-1"
                    />
                  ) : (
                    <span className="typo-label-md text-on-surface-variant" aria-hidden>
                      {brand.name.charAt(0).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col py-1.5">
                  <span
                    className={cn(
                      "text-on-surface truncate text-sm",
                      !brand.isActive && "text-on-surface-variant",
                    )}
                  >
                    {brand.name}
                  </span>
                  <span className="text-on-surface-variant text-xs tabular-nums">
                    {brand.productCount} sản phẩm{!brand.isActive && " · Đang ẩn"}
                  </span>
                </span>
                {canManage && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="text-on-surface-variant size-11"
                        aria-label={`Tùy chọn thương hiệu ${brand.name}`}
                      >
                        <EllipsisVerticalIcon aria-hidden />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem
                        className="min-h-11 px-3"
                        onSelect={() => state.openEdit(brand)}
                      >
                        <PencilIcon aria-hidden />
                        Sửa thương hiệu
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="min-h-11 px-3"
                        disabled={state.isToggling}
                        onSelect={() => state.toggleActive(brand)}
                      >
                        {brand.isActive ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
                        {brand.isActive ? "Ẩn khỏi trang bán hàng" : "Hiện lại"}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            ))}
            {visible.length === 0 && (
              <li className="text-on-surface-variant py-8 text-center text-sm">
                Không có thương hiệu phù hợp
              </li>
            )}
          </ul>
        </>
      )}

      {state.editing !== undefined && (
        <BrandFormDialog brand={state.editing} onClose={state.closeForm} />
      )}
    </Panel>
  );
}
