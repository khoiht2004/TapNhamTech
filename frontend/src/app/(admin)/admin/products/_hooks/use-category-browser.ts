import { useState } from "react";
import { normalizeText } from "@/utils/format";
import type { CategoryTree } from "./use-categories";

/** Tìm danh mục và mở/gập từng nhóm. Mặc định gập hết, trừ nhóm đang lọc */
export function useCategoryBrowser(tree: CategoryTree[], selected: string) {
  const [keyword, setKeyword] = useState("");
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const search = normalizeText(keyword);

  const groups = tree.flatMap((root) => {
    const isRootMatch = normalizeText(root.name).includes(search);
    // Tên nhóm khớp thì giữ đủ danh mục con, không thì chỉ giữ mục con khớp
    const children = isRootMatch ? root.children : root.children.filter((c) => normalizeText(c.name).includes(search));
    if (!isRootMatch && children.length === 0) return [];
    const hasSelected = root.id === selected || root.children.some((c) => c.id === selected);
    return [{ root, children, isOpen: search ? true : (toggled[root.id] ?? hasSelected) }];
  });

  return {
    keyword,
    setKeyword,
    groups,
    isSearching: Boolean(search),
    setOpen: (id: string, isOpen: boolean) => setToggled((prev) => ({ ...prev, [id]: isOpen })),
  };
}
