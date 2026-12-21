import { zodResolver } from "@hookform/resolvers/zod";
import { skipToken } from "@reduxjs/toolkit/query/react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { useGetProvincesQuery, useGetWardsQuery } from "@/services/address.service";
import { useSaveBranchMutation } from "@/services/admin-system.service";
import { getErrorMessage } from "@/services/base-query";
import type { StoreBranch } from "@/types";
import { branchSchema, type BranchForm } from "@/validations/admin.schema";

/** branch = null → thêm mới */
export function useBranchForm(branch: StoreBranch | null, onSaved: () => void) {
  const [save, { isLoading }] = useSaveBranchMutation();
  const form = useForm<BranchForm>({
    resolver: zodResolver(branchSchema),
    defaultValues: {
      name: branch?.name ?? "",
      street: branch?.street ?? "",
      provinceCode: branch?.provinceCode ?? "",
      wardCode: branch?.wardCode ?? "",
    },
  });

  const provinceCode = useWatch({ control: form.control, name: "provinceCode" });
  const provinces = useGetProvincesQuery();
  const wards = useGetWardsQuery(provinceCode || skipToken);

  const onSubmit = form.handleSubmit(async (body) => {
    try {
      await save({ id: branch?.id ?? null, body }).unwrap();
      toast.success(branch ? "Đã cập nhật chi nhánh" : "Đã thêm chi nhánh");
      onSaved();
    } catch (error) {
      toast.error(getErrorMessage(error, "Không lưu được chi nhánh"));
    }
  });

  return {
    form,
    onSubmit,
    isSaving: isLoading,
    provinces: provinces.data ?? [],
    // currentData: đổi tỉnh thì không hiện phường của tỉnh cũ
    wards: wards.currentData ?? [],
    canPickWard: Boolean(provinceCode) && !wards.isFetching,
    resetWard: () => form.setValue("wardCode", ""),
  };
}
