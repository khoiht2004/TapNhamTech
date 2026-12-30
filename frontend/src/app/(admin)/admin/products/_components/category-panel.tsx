"use client";

import { BoxesIcon, ChevronDownIcon, PlusIcon } from "lucide-react";
import { Panel } from "@/components/admin/panel";
import { SearchInput } from "@/components/common/search-input";
import { useCan } from "@/hooks/use-can";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getCategoryIcon } from "@/config/category-icons";
import { cn } from "@/lib/utils";
import type { useCategories } from "../_hooks/use-categories";
import { useCategoryBrowser } from "../_hooks/use-category-browser";
import { CategoryFormDialog } from "./category-form-dialog";
import { CategoryRow } from "./category-row";

type CategoryPanelProps = {
  state: ReturnType<typeof useCategories>;
  /** Danh mục đang lọc, "all" = không lọc */
  selected: string;
  onSelect: (id: string) => void;
};

/** Nhóm danh mục gập/mở được. Bấm tên để lọc bảng sản phẩm bên cạnh, nút ⋯ để sửa hoặc ẩn */
export function CategoryPanel({ state, selected, onSelect }: CategoryPanelProps) {
  const { keyword, setKeyword, groups, isSearching, setOpen } = useCategoryBrowser(
    state.tree,
    selected,
  );
  const total = state.categories?.reduce((sum, c) => sum + c.productCount, 0) ?? 0;
  const { can } = useCan();
  const menu = {
    onEdit: state.openEdit,
    onToggleActive: state.toggleActive,
    isToggling: state.isToggling,
  };

  return (
    <Panel
      title="Danh mục"
      description={
        state.categories &&
        `${state.tree.length} nhóm, ${state.categories.length - state.tree.length} danh mục con`
      }
      flush
      actions={
        can("category.manage") && (
          <Button variant="outline" className="text-primary h-11 px-3" onClick={state.openCreate}>
            <PlusIcon aria-hidden />
            Thêm
            <span className="sr-only">danh mục</span>
          </Button>
        )
      }
    >
      {state.isError && (
        <div
          role="alert"
          className="text-on-surface-variant flex flex-col items-center gap-3 py-6 text-sm"
        >
          Không tải được danh mục
          <Button variant="outline" className="h-11 px-5" onClick={state.retry}>
            Thử lại
          </Button>
        </div>
      )}
      {!state.categories && !state.isError && <Skeleton className="m-4 h-64" />}
      {state.categories && (
        <>
          <SearchInput
            label="Tìm danh mục"
            placeholder="Tìm danh mục"
            value={keyword}
            onChange={setKeyword}
            className="px-4 py-3 [&>svg]:left-7"
          />
          <ul className="border-outline-variant flex max-h-112 flex-col gap-1 overflow-y-auto border-t p-2 xl:max-h-160">
            {!isSearching && (
              <li>
                <CategoryRow
                  icon={BoxesIcon}
                  name="Tất cả sản phẩm"
                  count={total}
                  isSelected={selected === "all"}
                  onSelect={() => onSelect("all")}
                />
              </li>
            )}
            {groups.map(({ root, children, isOpen }) => (
              <li key={root.id}>
                <CategoryRow
                  icon={getCategoryIcon(root.slug)}
                  name={root.name}
                  count={root.totalProducts}
                  category={root}
                  menu={menu}
                  isSelected={selected === root.id}
                  onSelect={() => {
                    onSelect(root.id);
                    setOpen(root.id, true);
                  }}
                  toggle={
                    children.length > 0 &&
                    !isSearching && (
                      <Button
                        variant="ghost"
                        className="text-on-surface-variant size-11"
                        aria-expanded={isOpen}
                        aria-label={`Danh mục con của ${root.name}`}
                        onClick={() => setOpen(root.id, !isOpen)}
                      >
                        <ChevronDownIcon
                          className={cn("transition-transform", isOpen && "rotate-180")}
                          aria-hidden
                        />
                      </Button>
                    )
                  }
                />
                {isOpen && children.length > 0 && (
                  <ul className="border-outline-variant my-1 ml-6 flex flex-col gap-0.5 border-l pl-2">
                    {children.map((child) => (
                      <li key={child.id}>
                        <CategoryRow
                          name={child.name}
                          count={child.productCount}
                          category={child}
                          menu={menu}
                          isSelected={selected === child.id}
                          onSelect={() => onSelect(child.id)}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
            {groups.length === 0 && (
              <li className="text-on-surface-variant py-8 text-center text-sm">
                Không có danh mục phù hợp
              </li>
            )}
          </ul>
        </>
      )}

      {state.editing !== undefined && (
        <CategoryFormDialog category={state.editing} tree={state.tree} onClose={state.closeForm} />
      )}
    </Panel>
  );
}
