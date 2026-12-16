"use client";

import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSearchForm } from "@/hooks/use-search-form";

export function HeaderSearch() {
  const { keyword, setKeyword, onSubmit } = useSearchForm();

  return (
    <form role="search" onSubmit={onSubmit} className="relative flex w-full items-center">
      <SearchIcon className="pointer-events-none absolute left-3.5 size-5 text-on-surface-variant" aria-hidden />
      <Input
        type="search"
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Tìm iPhone 18, laptop gaming, RTX 5070..."
        aria-label="Tìm kiếm sản phẩm"
        className="h-11 bg-surface-low pr-20 pl-11 focus-visible:bg-surface-lowest"
      />
      <Button type="submit" size="sm" className="absolute right-1.5 h-8 rounded-sm px-3">
        Tìm
      </Button>
    </form>
  );
}
