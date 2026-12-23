import { useState } from "react";
import { toast } from "sonner";
import { useGetAdminBrandsQuery, useSetBrandActiveMutation } from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { AdminBrand } from "@/types";
import { normalizeText } from "@/utils/format";

/** Danh sách thương hiệu, tìm theo tên, mở form thêm/sửa, ẩn/hiện */
export function useBrands() {
  const { data, isError, refetch } = useGetAdminBrandsQuery();
  const [setActive, { isLoading: isToggling }] = useSetBrandActiveMutation();
  const [keyword, setKeyword] = useState("");
  /** undefined = đóng form, null = thêm mới */
  const [editing, setEditing] = useState<AdminBrand | null | undefined>(undefined);
  const search = normalizeText(keyword);

  const toggleActive = async ({ id, name, isActive }: AdminBrand) => {
    try {
      await setActive({ id, isActive: !isActive }).unwrap();
      toast.success(isActive ? `Đã ẩn thương hiệu ${name}` : `Đã hiện lại thương hiệu ${name}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không đổi được trạng thái thương hiệu"));
    }
  };

  return {
    brands: data,
    visible: data?.filter((b) => normalizeText(b.name).includes(search)) ?? [],
    keyword,
    setKeyword,
    isError: isError && !data,
    retry: () => void refetch(),
    editing,
    openCreate: () => setEditing(null),
    openEdit: setEditing,
    closeForm: () => setEditing(undefined),
    toggleActive,
    isToggling,
  };
}
