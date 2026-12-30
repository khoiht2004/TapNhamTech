import {
  EllipsisVerticalIcon,
  EyeIcon,
  EyeOffIcon,
  PencilIcon,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { useCan } from "@/hooks/use-can";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { AdminCategory } from "@/types";

type CategoryMenuProps = {
  onEdit: (category: AdminCategory) => void;
  onToggleActive: (category: AdminCategory) => void;
  isToggling: boolean;
};

type CategoryRowProps = {
  name: string;
  count: number;
  isSelected: boolean;
  onSelect: () => void;
  /** Có icon = dòng nhóm (danh mục gốc) */
  icon?: LucideIcon;
  /** Nút mở/gập danh mục con */
  toggle?: ReactNode;
  /** Bỏ trống cho dòng "Tất cả" */
  category?: AdminCategory;
  menu?: CategoryMenuProps;
};

export function CategoryRow({
  name,
  count,
  isSelected,
  onSelect,
  icon: Icon,
  toggle,
  category,
  menu,
}: CategoryRowProps) {
  const isHidden = category?.isActive === false;

  return (
    <div
      className={cn(
        "flex items-center rounded-lg transition-colors",
        isSelected ? "bg-surface-variant" : "hover:bg-surface-low",
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        onClick={onSelect}
        className={cn(
          "focus-visible:ring-ring/50 flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-left text-sm outline-none focus-visible:ring-3",
          Icon ? "min-h-13 py-1.5" : "min-h-11",
          isSelected ? "text-primary" : "text-on-surface",
        )}
      >
        {Icon ? (
          <>
            <Icon
              className={cn(
                "size-9 shrink-0 rounded-sm p-2",
                isSelected
                  ? "bg-primary text-on-primary"
                  : "bg-surface-container text-on-surface-variant",
              )}
              aria-hidden
            />
            <span className="flex min-w-0 flex-col">
              <span className="typo-title-sm">{name}</span>
              <span className="text-on-surface-variant text-xs tabular-nums">
                {count} sản phẩm{isHidden && " · Đang ẩn"}
              </span>
            </span>
          </>
        ) : (
          <>
            <span
              className={cn(
                "min-w-0",
                isSelected && "font-semibold",
                isHidden && "text-on-surface-variant",
              )}
            >
              {name}
            </span>
            {isHidden && (
              <span className="bg-surface-container text-on-surface-variant shrink-0 rounded-full px-2 py-0.5 text-xs">
                Đang ẩn
              </span>
            )}
            <span className="text-on-surface-variant ml-auto text-xs tabular-nums">
              {count}
              <span className="sr-only"> sản phẩm</span>
            </span>
          </>
        )}
      </button>
      {toggle}
      {category && menu && <CategoryMenu category={category} {...menu} />}
    </div>
  );
}

function CategoryMenu({
  category,
  onEdit,
  onToggleActive,
  isToggling,
}: CategoryMenuProps & { category: AdminCategory }) {
  const { can } = useCan();
  if (!can("category.manage")) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="text-on-surface-variant size-11"
          aria-label={`Tùy chọn danh mục ${category.name}`}
        >
          <EllipsisVerticalIcon aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem className="min-h-11 px-3" onSelect={() => onEdit(category)}>
          <PencilIcon aria-hidden />
          Sửa danh mục
        </DropdownMenuItem>
        <DropdownMenuItem
          className="min-h-11 px-3"
          disabled={isToggling}
          onSelect={() => onToggleActive(category)}
        >
          {category.isActive ? <EyeOffIcon aria-hidden /> : <EyeIcon aria-hidden />}
          {category.isActive ? "Ẩn khỏi trang bán hàng" : "Hiện lại"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
