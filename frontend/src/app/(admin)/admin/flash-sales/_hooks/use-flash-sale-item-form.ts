import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { useDebounce } from "@/hooks/use-debounce";
import {
  useAddFlashSaleItemMutation,
  useSearchVariantsQuery,
  useUpdateFlashSaleItemMutation,
} from "@/services/admin-product.service";
import { getErrorMessage } from "@/services/base-query";
import type { FlashSaleItem, VariantOption } from "@/types";
import {
  flashSaleItemSchema,
  type FlashSaleItemInput,
  type FlashSaleItemOutput,
} from "@/validations/admin.schema";

const MIN_SEARCH_LENGTH = 2;

/** item = null → thêm sản phẩm vào đợt */
export function useFlashSaleItemForm(
  saleId: string,
  item: FlashSaleItem | null,
  onSaved: () => void,
) {
  const [add, { isLoading: isAdding }] = useAddFlashSaleItemMutation();
  const [update, { isLoading: isUpdating }] = useUpdateFlashSaleItemMutation();
  const [keyword, setKeyword] = useState("");
  const [picked, setPicked] = useState<VariantOption | null>(null);

  const search = useDebounce(keyword.trim(), 300);
  const canSearch = search.length >= MIN_SEARCH_LENGTH;
  const results = useSearchVariantsQuery(canSearch && !picked && !item ? search : skipToken);

  const form = useForm<FlashSaleItemInput, unknown, FlashSaleItemOutput>({
    resolver: zodResolver(flashSaleItemSchema),
    defaultValues: {
      variantId: item?.id ?? "",
      salePrice: item?.salePrice ?? null,
      quantity: item?.quantity ?? 10,
    },
  });

  const onSubmit = form.handleSubmit(async ({ variantId, ...body }) => {
    try {
      if (item) await update({ saleId, itemId: item.id, body }).unwrap();
      else await add({ saleId, body: { ...body, variantId } }).unwrap();
      toast.success(item ? "Đã cập nhật giá sale" : "Đã thêm sản phẩm vào đợt sale");
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được sản phẩm sale"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isAdding || isUpdating,
    keyword,
    setKeyword,
    results: canSearch ? results.currentData : undefined,
    isSearching: results.isFetching,
    picked,
    pick: (variant: VariantOption) => {
      setPicked(variant);
      form.setValue("variantId", variant.id, { shouldValidate: true });
    },
    unpick: () => {
      setPicked(null);
      form.setValue("variantId", "");
    },
  };
}
